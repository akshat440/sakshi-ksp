'use strict';
const catalyst = require('zcatalyst-sdk-node');
const express  = require('express');
const app      = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', function: 'fn-trend-engine' }));

const HEAD_MAP = {
  1:'Crimes Against Body', 2:'Crimes Against Property', 3:'Crimes Against Women',
  4:'Crimes Against Children', 5:'Cyber Crimes', 6:'Narcotics & Drugs',
  7:'Arms & Explosives', 8:'SC/ST Atrocities', 9:'Gambling & Betting',
  10:'Excise Violations', 11:'Economic Offences', 12:'Public Order',
};

function detectAnomalies(dates, counts, category) {
  const out = [];
  counts.forEach((count, i) => {
    if (i < 5) return;
    const win  = counts.slice(Math.max(0,i-14), i);
    const mean = win.reduce((a,b)=>a+b,0)/win.length;
    const std  = Math.sqrt(win.reduce((a,b)=>a+Math.pow(b-mean,2),0)/win.length);
    const z    = std > 0 ? (count-mean)/std : 0;
    if (z > 2.0) out.push({ date:dates[i], count, mean:mean.toFixed(1), zScore:z.toFixed(2), severity:z>3?'CRITICAL':'HIGH', crimeCategory:category, message:`${category}: ${count} cases — ${z.toFixed(1)}σ above average` });
  });
  return out;
}

function forecastSMA(counts, horizon=14) {
  const w=Math.min(14,counts.length), win=counts.slice(-w);
  const mean=win.reduce((a,b)=>a+b,0)/win.length;
  const std=Math.sqrt(win.reduce((a,b)=>a+Math.pow(b-mean,2),0)/win.length);
  return Array.from({length:horizon},(_,i)=>({ dayOffset:i+1, forecast:Math.max(0,Math.round(mean)), upperBound:Math.max(0,Math.round(mean+2*std)), lowerBound:Math.max(0,Math.round(mean-2*std)) }));
}

function dbscan(points, eps=0.05, minPts=3) {
  const labels=new Array(points.length).fill(-1);
  let cid=0;
  const adj=(i)=>points.reduce((a,p,j)=>{ const d=Math.sqrt(Math.pow(points[i].lat-p.lat,2)+Math.pow(points[i].lng-p.lng,2)); if(d<=eps)a.push(j); return a; },[]);
  for(let i=0;i<points.length;i++){
    if(labels[i]!==-1)continue;
    const nbs=adj(i);
    if(nbs.length<minPts){labels[i]=0;continue;}
    cid++;labels[i]=cid;
    const seed=[...nbs];
    while(seed.length){ const j=seed.shift(); if(labels[j]===0)labels[j]=cid; if(labels[j]!==-1)continue; labels[j]=cid; const n2=adj(j); if(n2.length>=minPts)seed.push(...n2.filter(n=>labels[n]===-1)); }
  }
  const clusters={};
  points.forEach((p,i)=>{ const c=labels[i]; if(c<=0)return; clusters[c]=clusters[c]||{points:[],types:{}}; clusters[c].points.push(p); clusters[c].types[p.crimeType]=(clusters[c].types[p.crimeType]||0)+1; });
  return Object.entries(clusters).map(([id,c])=>{ const lats=c.points.map(p=>p.lat),lngs=c.points.map(p=>p.lng); const top=Object.entries(c.types).sort((a,b)=>b[1]-a[1])[0]; return { clusterID:parseInt(id), centroidLat:parseFloat((lats.reduce((a,b)=>a+b,0)/lats.length).toFixed(6)), centroidLng:parseFloat((lngs.reduce((a,b)=>a+b,0)/lngs.length).toFixed(6)), crimeCount:c.points.length, dominantCrime:top?.[0]||'Mixed', dominantCount:top?.[1]||0, radius_km:(eps*111).toFixed(1) }; }).sort((a,b)=>b.crimeCount-a.crimeCount);
}

app.post('/trends', async (req, res) => {
  try {
    const catalystApp = catalyst.initialize(req, { scope: 'admin' });
    const zcql = catalystApp.zcql();
    const { mode='dashboard', dateFrom='2022-01-01', dateTo='2026-06-01' } = req.body;

    if (mode === 'hotspot') {
      const rows = await zcql.executeZCQLQuery(
        `SELECT CaseMaster.latitude, CaseMaster.longitude, CaseMaster.CrimeMajorHeadID
         FROM CaseMaster WHERE CaseMaster.latitude > 0 LIMIT 200`
      );
      const points = rows.map(r=>({ lat:parseFloat(r.CaseMaster?.latitude||0), lng:parseFloat(r.CaseMaster?.longitude||0), crimeType:HEAD_MAP[parseInt(r.CaseMaster?.CrimeMajorHeadID)]||'Unknown' })).filter(p=>p.lat&&p.lng&&!isNaN(p.lat));
      return res.json({ success:true, mode:'hotspot', clusters:dbscan(points,0.04,3), totalPoints:points.length });
    }

    const rows = await zcql.executeZCQLQuery(
      `SELECT CaseMaster.CrimeRegisteredDate, CaseMaster.CrimeMajorHeadID, CaseMaster.GravityOffenceID, CaseMaster.PoliceStationID
       FROM CaseMaster
       WHERE CaseMaster.CrimeRegisteredDate >= '${dateFrom}'
       LIMIT 200`
    );

    const byCategory = {};
    rows.forEach(r => {
      const date = (r.CaseMaster?.CrimeRegisteredDate||'').split(' ')[0];
      const hid  = parseInt(r.CaseMaster?.CrimeMajorHeadID);
      const cat  = HEAD_MAP[hid] || `Crime-${hid}`;
      if (!date) return;
      byCategory[cat] = byCategory[cat] || {};
      byCategory[cat][date] = (byCategory[cat][date]||0)+1;
    });

    const allDates=[...new Set(rows.map(r=>(r.CaseMaster?.CrimeRegisteredDate||'').split(' ')[0]).filter(Boolean))].sort();
    const trendSeries={}, forecasts={}, allAnomalies=[];

    Object.entries(byCategory).forEach(([cat,dateMap])=>{
      const counts=allDates.map(d=>dateMap[d]||0);
      trendSeries[cat]={dates:allDates,counts};
      forecasts[cat]=forecastSMA(counts,14);
      allAnomalies.push(...detectAnomalies(allDates,counts,cat));
    });

    const districtSummary = Object.entries(byCategory).map(([cat,dm])=>({
      districtName:cat, totalCases:Object.values(dm).reduce((a,b)=>a+b,0),
      heinousCases:rows.filter(r=>(HEAD_MAP[parseInt(r.CaseMaster?.CrimeMajorHeadID)]===cat)&&parseInt(r.CaseMaster?.GravityOffenceID)===1).length,
      topCrime:cat,
    }));

    res.json({
      success:true, mode, trendSeries, forecasts,
      anomalies:allAnomalies.sort((a,b)=>parseFloat(b.zScore)-parseFloat(a.zScore)).slice(0,20),
      districtSummary,
      summary:{ totalCases:rows.length, categories:Object.keys(byCategory).length, anomalyCount:allAnomalies.length, criticalAlerts:allAnomalies.filter(a=>a.severity==='CRITICAL').length },
      generatedAt:new Date().toISOString(),
    });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = app;
