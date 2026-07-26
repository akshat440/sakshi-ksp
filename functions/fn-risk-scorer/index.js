'use strict';
const catalyst = require('zcatalyst-sdk-node');
const express  = require('express');
const app      = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', function: 'fn-risk-scorer' }));

function computeRisk(features) {
  const f = features;
  const contrib = {
    priorCaseCount:   Math.min(f.priorCaseCount * 8, 25),
    heinousCaseCount: Math.min(f.heinousCaseCount * 10, 25),
    chargesheetRate:  f.chargesheetRate * 15,
    recencyFactor:    f.daysSinceLastCrime < 90 ? 10 : f.daysSinceLastCrime < 365 ? 5 : 2,
    crimeDiversity:   Math.min(f.crimeDiversity * 2, 8),
    severityScore:    (f.severityScore / 10) * 10,
    ageRisk:          f.ageAtFirstCrime < 21 ? 6 : 0,
    frequencyRisk:    f.avgDaysBetweenCrimes < 90 ? 8 : f.avgDaysBetweenCrimes < 180 ? 4 : 0,
  };
  const raw   = Object.values(contrib).reduce((a,b)=>a+b,0);
  const score = Math.min(raw/100, 1.0);
  const tier  = score >= 0.65 ? 'HIGH' : score >= 0.35 ? 'MEDIUM' : 'LOW';
  const shap  = Object.entries(contrib)
    .map(([feature, contribution]) => ({ feature, contribution: parseFloat(contribution.toFixed(2)) }))
    .sort((a,b) => b.contribution-a.contribution).slice(0,6);
  return { riskScore: parseFloat(score.toFixed(4)), riskTier: tier, shapValues: shap };
}

app.post('/score', async (req, res) => {
  try {
    const catalystApp = catalyst.initialize(req, { scope: 'admin' });
    const zcql = catalystApp.zcql();
    const { accusedMasterID, accusedMasterIDs } = req.body;
    const inputID = parseInt(accusedMasterID || (accusedMasterIDs||[])[0] || 1);

    // Step 1: Get accused by position (input 1,2,3 = first, second, third accused)
    const allAccused = await zcql.executeZCQLQuery(
      `SELECT Accused.ROWID, Accused.AccusedName, Accused.AgeYear, Accused.CaseMasterID
       FROM Accused LIMIT 200`
    );

    // Find by index or ROWID
    let accused = allAccused.find(r => r.Accused?.ROWID == inputID);
    if (!accused) {
      // Try by position
      const idx = Math.max(0, inputID - 1);
      accused = allAccused[idx];
    }
    if (!accused) return res.json({ success: false, error: 'Accused not found. Try ID between 1-200' });

    const name = accused.Accused?.AccusedName || 'Unknown';
    const age  = parseInt(accused.Accused?.AgeYear || 30);

    // Step 2: Find all accused records with same name (same person, multiple cases)
    const samePersonRows = allAccused.filter(r =>
      r.Accused?.AccusedName === name
    );

    // Step 3: Get case details for each CaseMasterID
    const caseMasterIDs = [...new Set(samePersonRows.map(r => r.Accused?.CaseMasterID).filter(Boolean))];

    let caseDetails = [];
    if (caseMasterIDs.length > 0) {
      // Fetch cases in batches
      const caseRows = await zcql.executeZCQLQuery(
        `SELECT CaseMaster.ROWID, CaseMaster.CrimeRegisteredDate,
                CaseMaster.GravityOffenceID, CaseMaster.CrimeMajorHeadID,
                CaseMaster.CaseStatusID
         FROM CaseMaster LIMIT 200`
      );
      // Match by position-based ID stored in Accused.CaseMasterID
      caseDetails = caseRows.filter(r =>
        caseMasterIDs.includes(r.CaseMaster?.ROWID) ||
        caseMasterIDs.map(String).includes(String(r.CaseMaster?.ROWID))
      );
    }

    const priorCaseCount = samePersonRows.length;
    const heinousCases   = caseDetails.filter(r => parseInt(r.CaseMaster?.GravityOffenceID) === 1).length;
    const dates          = caseDetails
      .map(r => new Date(r.CaseMaster?.CrimeRegisteredDate))
      .filter(d => !isNaN(d)).sort((a,b) => a-b);
    const gaps           = dates.length > 1 ? dates.slice(1).map((d,i) => (d-dates[i])/86400000) : [999];
    const avgDays        = gaps.reduce((a,b)=>a+b,0) / gaps.length;
    const lastDate       = dates[dates.length-1];
    const daysSinceLast  = lastDate ? (Date.now()-lastDate)/86400000 : 9999;
    const crimeHeads     = new Set(caseDetails.map(r => r.CaseMaster?.CrimeMajorHeadID));

    const features = {
      priorCaseCount,
      heinousCaseCount:    heinousCases,
      chargesheetRate:     priorCaseCount > 0 ? 0.5 : 0,
      avgDaysBetweenCrimes:parseFloat(avgDays.toFixed(1)),
      crimeDiversity:      crimeHeads.size,
      severityScore:       heinousCases > 0 ? 8 : 4,
      daysSinceLastCrime:  parseFloat(daysSinceLast.toFixed(0)),
      ageAtFirstCrime:     Math.max(14, age - priorCaseCount),
    };

    const risk = computeRisk(features);
    const narratives = {
      HIGH:   `HIGH RISK — ${priorCaseCount} case(s) linked to ${name}. Recommend priority monitoring.`,
      MEDIUM: `MEDIUM RISK — ${priorCaseCount} case(s) found. Standard monitoring advised.`,
      LOW:    `LOW RISK — ${priorCaseCount} case(s). Routine follow-up sufficient.`,
    };

    res.json({
      success: true,
      results: [{
        accusedMasterID: accused.Accused?.ROWID,
        accusedName:     name,
        age,
        riskTier:    risk.riskTier,
        riskScore:   risk.riskScore,
        confidence:  priorCaseCount > 3 ? 'High' : priorCaseCount > 1 ? 'Medium' : 'Low',
        narrative:   narratives[risk.riskTier],
        shapValues:  risk.shapValues,
        features,
        explanationCard: {
          criminologicalBasis: 'Based on Travaini et al. (2022) meta-analysis of 79 ML recidivism studies.',
          recommendation: risk.riskTier === 'HIGH' ? 'Immediate priority. Flag for repeat offender registry.' : 'Standard processing.',
        },
      }],
      highRisk:  risk.riskTier === 'HIGH' ? 1 : 0,
      mediumRisk:risk.riskTier === 'MEDIUM' ? 1 : 0,
      lowRisk:   risk.riskTier === 'LOW' ? 1 : 0,
      scoredAt:  new Date().toISOString(),
    });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = app;
