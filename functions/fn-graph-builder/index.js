'use strict';
const catalyst = require('zcatalyst-sdk-node');
const express  = require('express');
const app      = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', function: 'fn-graph-builder' }));

function detectCommunities(nodes, edges) {
  const labels={}, adj={};
  nodes.forEach((n,i)=>{ labels[n.id]=i; adj[n.id]=[]; });
  edges.forEach(e=>{ adj[e.source]?.push(e.target); adj[e.target]?.push(e.source); });
  for (let iter=0;iter<5;iter++) {
    nodes.sort(()=>Math.random()-0.5).forEach(n=>{
      const nbs=adj[n.id]||[]; if (!nbs.length) return;
      const freq={};
      nbs.forEach(nb=>{ freq[labels[nb]]=(freq[labels[nb]]||0)+1; });
      labels[n.id]=Object.keys(freq).reduce((a,b)=>freq[a]>freq[b]?a:b);
    });
  }
  return labels;
}

app.post('/graph', async (req, res) => {
  try {
    const catalystApp = catalyst.initialize(req, { scope: 'admin' });
    const zcql = catalystApp.zcql();
    const { limit = 200 } = req.body;

    // Fetch accused records
    const rows = await zcql.executeZCQLQuery(
      `SELECT Accused.ROWID, Accused.AccusedName, Accused.AgeYear, Accused.CaseMasterID, Accused.GenderID
       FROM Accused LIMIT ${Math.min(parseInt(limit), 200)}`
    );

    // Fetch crime heads
    const headRows = await zcql.executeZCQLQuery(`SELECT CrimeHead.ROWID, CrimeHead.CrimeGroupName FROM CrimeHead LIMIT 20`);
    const headMap = {};
    headRows.forEach(r => { headMap[r.CrimeHead?.ROWID] = r.CrimeHead?.CrimeGroupName||'Unknown'; });

    // Fetch cases
    const caseRows = await zcql.executeZCQLQuery(
      `SELECT CaseMaster.ROWID, CaseMaster.CrimeMajorHeadID, CaseMaster.GravityOffenceID
       FROM CaseMaster LIMIT 200`
    );
    const caseMap = {};
    caseRows.forEach(r => { caseMap[r.CaseMaster?.ROWID] = r.CaseMaster; });

    // Build nodes
    const nodeMap = new Map();
    const casePeopleMap = new Map();

    rows.forEach(r => {
      const id   = r.Accused?.ROWID;
      const name = r.Accused?.AccusedName || 'Unknown';
      const cid  = r.Accused?.CaseMasterID;
      const key  = `acc_${id}`;
      const caseInfo = caseMap[cid] || {};
      const crimeType = headMap[caseInfo.CrimeMajorHeadID] || 'Unknown';

      if (!nodeMap.has(key)) {
        nodeMap.set(key, { id:key, label:name, type:'accused', age:r.Accused?.AgeYear, caseCount:0, crimeTypes:new Set(), riskTier:'Unknown', size:10 });
      }
      const node = nodeMap.get(key);
      node.caseCount++;
      node.crimeTypes.add(crimeType);
      node.size = Math.max(10, Math.min(35, node.caseCount * 6));

      const existing = casePeopleMap.get(cid) || [];
      existing.push(key);
      casePeopleMap.set(cid, existing);
    });

    const nodes = Array.from(nodeMap.values()).map(n => ({ ...n, crimeTypes: Array.from(n.crimeTypes) }));

    // Build co-accused edges
    const edgeSet = new Map();
    casePeopleMap.forEach((keys) => {
      for (let i=0;i<keys.length;i++) {
        for (let j=i+1;j<keys.length;j++) {
          const ek = [keys[i],keys[j]].sort().join('__');
          if (!edgeSet.has(ek)) edgeSet.set(ek, { id:`e_${edgeSet.size}`, source:keys[i], target:keys[j], weight:1, type:'co-accused' });
          else edgeSet.get(ek).weight++;
        }
      }
    });
    const edges = Array.from(edgeSet.values());

    // Compute degree centrality
    const degree = {};
    nodes.forEach(n=>{ degree[n.id]=0; });
    edges.forEach(e=>{ degree[e.source]=(degree[e.source]||0)+1; degree[e.target]=(degree[e.target]||0)+1; });

    const communities = detectCommunities(nodes, edges);
    const enriched = nodes.map(n => ({ ...n, degreeCentrality:degree[n.id]||0, betweennessCentrality:parseFloat(((degree[n.id]||0)/Math.max(nodes.length,1)).toFixed(4)), community:communities[n.id] }));
    const keyNodes = [...enriched].sort((a,b)=>b.degreeCentrality-a.degreeCentrality).slice(0,8).map(n=>({ id:n.id, label:n.label, reason:`${n.degreeCentrality} connections, ${n.caseCount} case(s)`, riskTier:n.riskTier }));
    const commMap = {};
    enriched.forEach(n=>{ commMap[n.community]=commMap[n.community]||[]; commMap[n.community].push(n.label); });
    const communities_summary = Object.entries(commMap).sort((a,b)=>b[1].length-a[1].length).slice(0,8).map(([id,m])=>({ communityID:id, size:m.length, members:m.slice(0,4) }));

    res.json({
      success:true,
      graph: {
        nodes:enriched, edges,
        stats:{ totalNodes:enriched.length, totalEdges:edges.length, repeatOffenders:enriched.filter(n=>n.caseCount>1).length, communities:Object.keys(commMap).length },
        keyNodes, communities:communities_summary,
      },
      generatedAt:new Date().toISOString(),
    });
  } catch(err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = app;
