'use strict';
const express  = require('express');
const catalyst = require('zcatalyst-sdk-node');
const app      = express();
app.use(express.json());





app.get('/health', (req, res) => res.json({ status: 'ok', function: 'fn-case-summary' }));

app.post('/summary', async (req, res) => {
  try {
    const catalystApp = catalyst.initialize(req, { scope: "admin" });
    const zcql = catalystApp.zcql();
    const { caseMasterID } = req.body;
    if (!caseMasterID) return res.status(400).json({ error: 'caseMasterID required' });
    const id = parseInt(caseMasterID);

    const [caseRows, complainants, victims, accuseds, arrests, chargesheet, actSections] = await Promise.all([
      zcql.executeZCQLQuery(`SELECT cm.CrimeNo, cm.CaseNo, cm.CrimeRegisteredDate, cm.IncidentFromDate, cm.IncidentToDate, cm.BriefFacts, cm.latitude, cm.longitude, cc.LookupValue, go.LookupValue, ch.CrimeGroupName, cs.CrimeHeadName, csm.CaseStatusName, u.UnitName, d.DistrictName, e.FirstName, r.RankName FROM CaseMaster cm JOIN CaseCategory cc ON cm.CaseCategoryID = cc.CaseCategoryID JOIN GravityOffence go ON cm.GravityOffenceID = go.GravityOffenceID JOIN CrimeHead ch ON cm.CrimeMajorHeadID = ch.CrimeHeadID JOIN CrimeSubHead cs ON cm.CrimeMinorHeadID = cs.CrimeSubHeadID JOIN CaseStatusMaster csm ON cm.CaseStatusID = csm.CaseStatusID JOIN Unit u ON cm.PoliceStationID = u.UnitID JOIN District d ON u.DistrictID = d.DistrictID JOIN Employee e ON cm.PolicePersonID = e.EmployeeID JOIN Rank r ON e.RankID = r.RankID WHERE cm.CaseMasterID = ${id} LIMIT 1`),
      zcql.executeZCQLQuery(`SELECT cd.ComplainantName, cd.AgeYear, cd.GenderID, om.OccupationName, rm.ReligionName, cast.caste_master_name FROM ComplainantDetails cd JOIN OccupationMaster om ON cd.OccupationID = om.OccupationID JOIN ReligionMaster rm ON cd.ReligionID = rm.ReligionID JOIN CasteMaster cast ON cd.CasteID = cast.caste_master_id WHERE cd.CaseMasterID = ${id} LIMIT 5`),
      zcql.executeZCQLQuery(`SELECT v.VictimName, v.AgeYear, v.GenderID, v.VictimPolice FROM Victim v WHERE v.CaseMasterID = ${id} LIMIT 10`),
      zcql.executeZCQLQuery(`SELECT a.AccusedName, a.AgeYear, a.GenderID, a.PersonID FROM Accused a WHERE a.CaseMasterID = ${id} LIMIT 10`),
      zcql.executeZCQLQuery(`SELECT ar.ArrestSurrenderDate, ar.ArrestSurrenderTypeID, ar.IsAccused, e.FirstName FROM ArrestSurrender ar JOIN Employee e ON ar.IOID = e.EmployeeID WHERE ar.CaseMasterID = ${id} LIMIT 5`),
      zcql.executeZCQLQuery(`SELECT cd.csdate, cd.cstype FROM ChargesheetDetails cd WHERE cd.CaseMasterID = ${id} LIMIT 1`),
      zcql.executeZCQLQuery(`SELECT asa.ActID, asa.SectionID, a.ShortName FROM ActSectionAssociation asa JOIN Act a ON asa.ActID = a.ActCode WHERE asa.CaseMasterID = ${id} LIMIT 10`),
    ]);

    const c = caseRows[0] || {};
    const extract = (row, ...keys) => {
      for (const k of keys) { if (row[k] !== undefined) return row[k]; }
      for (const subKey of Object.keys(row)) { if (typeof row[subKey] === 'object') { const v = extract(row[subKey], ...keys); if (v !== undefined) return v; } }
      return null;
    };

    // Build timeline
    const timeline = [];
    const addEvent = (date, event, type) => { if (date) timeline.push({ date, event, type }); };
    addEvent(extract(c, 'IncidentFromDate'), 'Incident occurred', 'incident');
    addEvent(extract(c, 'CrimeRegisteredDate'), `FIR registered (${extract(c,'CrimeNo') || ''})`, 'registration');
    arrests.forEach((a,i) => addEvent(extract(a,'ArrestSurrenderDate'), `Arrest/Surrender ${i+1}`, 'arrest'));
    chargesheet.forEach(cs => {
      const t = { A:'Chargesheet filed', B:'Closed — False Case', C:'Closed — Undetected' };
      addEvent(extract(cs,'csdate'), t[extract(cs,'cstype')] || 'Final report', 'chargesheet');
    });
    timeline.sort((a,b) => new Date(a.date) - new Date(b.date));

    // Similar cases
    const crimeMinorHeadID = extract(c, 'CrimeMinorHeadID') || 1;
    const similar = await zcql.executeZCQLQuery(
      `SELECT cm.CaseMasterID, cm.CrimeNo, cm.CrimeRegisteredDate, csm.CaseStatusName, cd.cstype
       FROM CaseMaster cm
       JOIN CaseStatusMaster csm ON cm.CaseStatusID = csm.CaseStatusID
       LEFT JOIN ChargesheetDetails cd ON cm.CaseMasterID = cd.CaseMasterID
       WHERE cm.CaseMasterID != ${id} LIMIT 5`
    );

    const outcomeStats = similar.reduce((acc, s) => {
      const t = extract(s,'cstype') || 'Pending';
      acc[t] = (acc[t] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true, caseMasterID: id,
      caseData: { case: c, complainants, victims, accuseds, arrests, chargesheet: chargesheet[0] || null, actSections },
      timeline,
      similarCases: {
        cases: similar, outcomeStats,
        insight: similar.length > 0 ? `${similar.length} similar cases found. ${outcomeStats['A']||0} chargesheeted, ${outcomeStats['B']||0} false, ${outcomeStats['C']||0} undetected.` : 'No similar cases found.',
      },
      summary: `Case ${extract(c,'CrimeNo')||id}: ${extract(c,'CrimeHeadName')||extract(c,'CrimeGroupName')||'Crime'} registered at ${extract(c,'UnitName')||'station'} on ${extract(c,'CrimeRegisteredDate')||'date'}. ${accuseds.length} accused, ${victims.length} victim(s). Status: ${extract(c,'CaseStatusName')||'Unknown'}.`,
      generatedAt: new Date().toISOString(),
    });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = app;
