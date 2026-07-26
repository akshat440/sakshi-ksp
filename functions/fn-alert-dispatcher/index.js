'use strict';
const catalyst = require('zcatalyst-sdk-node');
const express  = require('express');
const app      = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', function: 'fn-alert-dispatcher' }));

app.post('/alerts', async (req, res) => {
  try {
    const catalystApp = catalyst.initialize(req, { scope: 'admin' });
    const zcql = catalystApp.zcql();

    const rows = await zcql.executeZCQLQuery(
      `SELECT CaseMaster.CrimeRegisteredDate, CaseMaster.CrimeMajorHeadID
       FROM CaseMaster
       WHERE CaseMaster.CrimeRegisteredDate >= '2025-01-01'
       LIMIT 200`
    );

    const headRows = await zcql.executeZCQLQuery(
      `SELECT CrimeHead.ROWID, CrimeHead.CrimeGroupName FROM CrimeHead LIMIT 20`
    );
    const headMap = {};
    headRows.forEach(r => {
      headMap[r.CrimeHead?.ROWID] = r.CrimeHead?.CrimeGroupName || 'Unknown';
    });

    const grouped = {};
    rows.forEach(r => {
      const date = (r.CaseMaster?.CrimeRegisteredDate || '').split(' ')[0];
      const hid  = r.CaseMaster?.CrimeMajorHeadID;
      const cat  = headMap[hid] || `Crime-${hid}`;
      if (!date) return;
      grouped[cat] = grouped[cat] || { crimeCategory: cat, dateMap: {} };
      grouped[cat].dateMap[date] = (grouped[cat].dateMap[date] || 0) + 1;
    });

    const alerts = [];
    Object.values(grouped).forEach(g => {
      const dates  = Object.keys(g.dateMap).sort();
      const counts = dates.map(d => g.dateMap[d]);
      if (counts.length < 3) return;
      const baseline = counts.slice(0, -1);
      const mean = baseline.reduce((a,b)=>a+b,0) / baseline.length;
      const std  = Math.sqrt(baseline.reduce((a,b)=>a+Math.pow(b-mean,2),0) / baseline.length);
      const latest = counts[counts.length-1];
      const zScore = std > 0 ? (latest - mean) / std : 0;
      if (zScore >= 1.5 && latest >= 2) {
        alerts.push({
          crimeCategory: g.crimeCategory,
          date:          dates[dates.length-1],
          count:         latest,
          mean:          parseFloat(mean.toFixed(1)),
          zScore:        parseFloat(zScore.toFixed(2)),
          severity:      zScore >= 3.0 ? 'CRITICAL' : 'HIGH',
          districtName:  'Karnataka',
          districtID:    0,
          message:       `${g.crimeCategory}: ${latest} cases on ${dates[dates.length-1]} — ${zScore.toFixed(1)}σ above average of ${mean.toFixed(1)}`,
        });
      }
    });

    res.json({
      success:       true,
      alerts:        alerts.sort((a,b)=>b.zScore-a.zScore).slice(0,20),
      totalAlerts:   alerts.length,
      criticalAlerts:alerts.filter(a=>a.severity==='CRITICAL').length,
      computedAt:    new Date().toISOString(),
    });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = app;
