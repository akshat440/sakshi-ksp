const BASE='https://sakshi-ksp-60075655260.development.catalystserverless.in/server';
async function call(fn,path,body){
  const r=await fetch(`${BASE}/${fn}${path}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  return r.json();
}
export const api={
  query:(q)=>call('fn-fir-query','/query',{query:q}),
  dashboard:(f)=>call('fn-trend-engine','/trends',{mode:'dashboard',...f}),
  hotspots:(f)=>call('fn-trend-engine','/trends',{mode:'hotspot',...f}),
  alerts:()=>call('fn-alert-dispatcher','/alerts',{mode:'compute'}),
  buildGraph:(f)=>call('fn-graph-builder','/graph',f),
  riskScore:(id)=>call('fn-risk-scorer','/score',{accusedMasterID:id}),
  voiceQuery:(q,lang,hist)=>call('fn-kannada-voice','/voice',{textQuery:q,language:lang,conversationHistory:hist}),
  accusedSearch:(s)=>call('fn-fir-query','/query',{query:`accused person ${s}`}),
};
