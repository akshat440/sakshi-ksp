'use strict';
const catalyst = require('zcatalyst-sdk-node');
const express  = require('express');
const app      = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', function: 'fn-fir-query' }));

// CrimeMajorHeadID values stored in CaseMaster (1-12 integers from seed data)
const HEAD_MAP = {
  1:  'Crimes Against Body',
  2:  'Crimes Against Property',
  3:  'Crimes Against Women',
  4:  'Crimes Against Children',
  5:  'Cyber Crimes',
  6:  'Narcotics & Drugs',
  7:  'Arms & Explosives',
  8:  'SC/ST Atrocities',
  9:  'Gambling & Betting',
  10: 'Excise Violations',
  11: 'Economic Offences',
  12: 'Public Order',
};

function buildFilters(query) {
  const q = query.toLowerCase();
  let crimeFilter = '';
  if      (q.includes('murder') || q.includes('body') || q.includes('assault') || q.includes('hurt'))  crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 1';
  else if (q.includes('theft') || q.includes('robbery') || q.includes('property') || q.includes('burglary')) crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 2';
  else if (q.includes('rape') || q.includes('women') || q.includes('domestic') || q.includes('molestation')) crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 3';
  else if (q.includes('pocso') || q.includes('child'))                                                   crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 4';
  else if (q.includes('cyber') || q.includes('fraud') || q.includes('crypto') || q.includes('online') || q.includes('investment') || q.includes('phishing')) crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 5';
  else if (q.includes('drug') || q.includes('narcotics') || q.includes('ndps') || q.includes('ganja')) crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 6';
  else if (q.includes('arms') || q.includes('weapon') || q.includes('gun'))                             crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 7';
  else if (q.includes('sc/st') || q.includes('atrocity') || q.includes('caste'))                       crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 8';
  else if (q.includes('gambling') || q.includes('matka') || q.includes('betting'))                      crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 9';
  else if (q.includes('excise') || q.includes('liquor') || q.includes('arrack'))                        crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 10';
  else if (q.includes('economic') || q.includes('corruption') || q.includes('bribery') || q.includes('ponzi')) crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 11';
  else if (q.includes('riot') || q.includes('public order') || q.includes('unlawful'))                  crimeFilter = 'AND CaseMaster.CrimeMajorHeadID = 12';

  let dateFilter = '';
  if      (q.includes('2026'))       dateFilter = "AND CaseMaster.CrimeRegisteredDate >= '2026-01-01'";
  else if (q.includes('2025'))       dateFilter = "AND CaseMaster.CrimeRegisteredDate >= '2025-01-01' AND CaseMaster.CrimeRegisteredDate <= '2025-12-31'";
  else if (q.includes('2024'))       dateFilter = "AND CaseMaster.CrimeRegisteredDate >= '2024-01-01' AND CaseMaster.CrimeRegisteredDate <= '2024-12-31'";
  else if (q.includes('last year'))  dateFilter = "AND CaseMaster.CrimeRegisteredDate >= '2025-01-01' AND CaseMaster.CrimeRegisteredDate <= '2025-12-31'";
  else if (q.includes('this year'))  dateFilter = "AND CaseMaster.CrimeRegisteredDate >= '2026-01-01'";

  let gravFilter = '';
  if (q.includes('heinous') || q.includes('serious')) gravFilter = 'AND CaseMaster.GravityOffenceID = 1';

  const isCount    = q.includes('how many') || q.includes('count') || q.includes('total');
  const isDistrict = q.includes('district') || q.includes('top');

  return { crimeFilter, dateFilter, gravFilter, isCount, isDistrict };
}

app.post('/query', async (req, res) => {
  try {
    const catalystApp = catalyst.initialize(req, { scope: 'admin' });
    const zcql  = catalystApp.zcql();
    const query = req.body.query || '';
    if (!query.trim()) return res.status(400).json({ error: 'query required' });

    const { crimeFilter, dateFilter, gravFilter, isCount } = buildFilters(query);

    const rows = await zcql.executeZCQLQuery(
      `SELECT CaseMaster.ROWID, CaseMaster.CrimeNo, CaseMaster.CrimeRegisteredDate,
              CaseMaster.CrimeMajorHeadID, CaseMaster.CrimeMinorHeadID,
              CaseMaster.GravityOffenceID, CaseMaster.CaseStatusID,
              CaseMaster.BriefFacts, CaseMaster.PoliceStationID
       FROM CaseMaster
       WHERE CaseMaster.CrimeRegisteredDate >= '2022-01-01'
       ${crimeFilter} ${dateFilter} ${gravFilter}
       LIMIT 200`
    );

    const enriched = rows.map(r => ({
      CrimeNo:             r.CaseMaster?.CrimeNo || 'N/A',
      CrimeRegisteredDate: (r.CaseMaster?.CrimeRegisteredDate||'').split(' ')[0],
      CrimeType:           HEAD_MAP[parseInt(r.CaseMaster?.CrimeMajorHeadID)] || 'Unknown',
      Gravity:             parseInt(r.CaseMaster?.GravityOffenceID) === 1 ? 'Heinous' : parseInt(r.CaseMaster?.GravityOffenceID) === 2 ? 'Non-Heinous' : 'Minor',
      Status:              parseInt(r.CaseMaster?.CaseStatusID) === 1 ? 'Under Investigation' : parseInt(r.CaseMaster?.CaseStatusID) === 2 ? 'Charge Sheeted' : 'Other',
      BriefFacts:          (r.CaseMaster?.BriefFacts||'').substring(0, 150),
      ROWID:               r.CaseMaster?.ROWID,
    }));

    let summary = '';
    if (isCount) {
      const byType = {};
      enriched.forEach(r => { byType[r.CrimeType] = (byType[r.CrimeType]||0)+1; });
      const top = Object.entries(byType).sort((a,b)=>b[1]-a[1]).map(([n,c])=>`  • ${n}: ${c}`).join('\n');
      summary = `Found ${enriched.length} matching cases.\n\nBreakdown:\n${top}`;
    } else {
      summary = `Found ${enriched.length} case(s):\n\n` +
        enriched.slice(0,8).map((r,i) =>
          `${i+1}. ${r.CrimeNo}\n   ${r.CrimeType} | ${r.Gravity} | ${r.CrimeRegisteredDate} | ${r.Status}`
        ).join('\n\n');
      if (enriched.length > 8) summary += `\n\n...and ${enriched.length - 8} more cases.`;
    }

    res.json({ success:true, query, results:enriched.slice(0,20), count:enriched.length, summary, timestamp:new Date().toISOString() });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = app;
