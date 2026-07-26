import React,{useState,useRef}from'react';
import{api}from'../../services/api';
const L={en:{title:'Fingerprint Intelligence',sub:'Module 6 — AFIS integration · Criminal record search · Match confidence scoring',search:'Search Database',placeholder:'Enter fingerprint ID, AFIS reference, or accused name...'},kn:{title:'ಫಿಂಗರ್‌ಪ್ರಿಂಟ್ ಬುದ್ಧಿಮತ್ತೆ',sub:'AFIS ಏಕೀಕರಣ · ಅಪರಾಧ ದಾಖಲೆ ಹುಡುಕಾಟ',search:'ಡೇಟಾಬೇಸ್ ಹುಡುಕಿ',placeholder:'ಫಿಂಗರ್‌ಪ್ರಿಂಟ್ ID ಅಥವಾ ಆರೋಪಿ ಹೆಸರು...'},hi:{title:'फिंगरप्रिंट इंटेलिजेंस',sub:'AFIS एकीकरण · आपराधिक रिकॉर्ड खोज',search:'डेटाबेस खोजें',placeholder:'फिंगरप्रिंट ID या आरोपी का नाम...'}};
const DEMO=['KA-BLR-2024-FP-00123','KA-MYS-2023-FP-00456','KA-HBL-2025-FP-00789'];
function Scanner({scanning,score,onScan}){
  const[prog,setProg]=useState(0);
  function start(){setProg(0);let p=0;const iv=setInterval(()=>{p+=2;setProg(p);if(p>=100){clearInterval(iv);onScan?.();}},40);}
  const col=score>80?'#276749':score>50?'#B7791F':score>0?'#C53030':'#718096';
  return(<div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:14}}>
    <div style={{position:'relative',width:190,height:230,border:`2px solid ${scanning?'#C8960C':'var(--b2)'}`,borderRadius:14,overflow:'hidden',background:'var(--elevated)',cursor:'pointer',transition:'border-color 0.3s'}} onClick={start}>
      <svg width="190" height="230" viewBox="0 0 190 230" style={{position:'absolute',inset:0}}>
        {[20,30,40,50,60,70,80,90,100,110,120].map((r,i)=><ellipse key={i} cx="95" cy="125" rx={r} ry={r*1.1} fill="none" stroke={scanning?`rgba(200,150,12,${0.25+i*0.04})`:'rgba(0,0,0,0.08)'} strokeWidth="1.5"/>)}
        <circle cx="95" cy="125" r="7" fill={scanning?'rgba(200,150,12,0.35)':'rgba(0,0,0,0.06)'} stroke={scanning?'#C8960C':'var(--b3)'} strokeWidth="1.5"/>
        <circle cx="95" cy="125" r="2.5" fill={scanning?'#C8960C':'var(--t3)'}/>
        <circle cx="64" cy="152" r="2.5" fill={scanning?'#C8960C':'var(--t3)'}/>
        <circle cx="126" cy="152" r="2.5" fill={scanning?'#C8960C':'var(--t3)'}/>
        {scanning&&[[80,112],[110,112],[74,136],[116,136],[86,160],[104,160]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="2" fill="#C8960C" opacity="0.7"/>)}
      </svg>
      {scanning&&prog<100&&<div style={{position:'absolute',left:0,right:0,top:`${prog*2.3}px`,height:2,background:'rgba(200,150,12,0.7)',boxShadow:'0 0 8px rgba(200,150,12,0.5)'}}/>}
      {score>0&&<div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',padding:10,background:'rgba(0,0,0,0.35)'}}><div style={{fontSize:12,fontWeight:800,color:col,letterSpacing:'0.08em'}}>{score>80?'HIGH MATCH':score>50?'PARTIAL MATCH':'LOW MATCH'}</div><div style={{fontSize:22,fontWeight:900,color:col,fontFamily:'JetBrains Mono,monospace'}}>{score}%</div></div>}
      {!scanning&&score===0&&<div style={{position:'absolute',inset:0,display:'flex',alignItems:'flex-end',justifyContent:'center',padding:10}}><div style={{fontSize:10.5,color:'var(--t3)',textAlign:'center'}}>Click to simulate AFIS scan</div></div>}
      {scanning&&<div style={{position:'absolute',bottom:0,left:0,right:0,height:3,background:'var(--b2)'}}><div style={{height:'100%',width:`${prog}%`,background:'#C8960C',transition:'width 0.04s'}}/></div>}
      {[['top','left'],['top','right'],['bottom','left'],['bottom','right']].map(([v,h],i)=><div key={i} style={{position:'absolute',[v]:8,[h]:8,width:15,height:15,borderTop:v==='top'?`2px solid ${scanning?'#C8960C':'var(--b3)'}`:undefined,borderBottom:v==='bottom'?`2px solid ${scanning?'#C8960C':'var(--b3)'}`:undefined,borderLeft:h==='left'?`2px solid ${scanning?'#C8960C':'var(--b3)'}`:undefined,borderRight:h==='right'?`2px solid ${scanning?'#C8960C':'var(--b3)'}`:undefined}}/>)}
    </div>
    {score>0&&<div style={{width:'100%'}}><div style={{display:'flex',justifyContent:'space-between',fontSize:11,marginBottom:4}}><span style={{color:'var(--t3)'}}>Match confidence</span><span style={{fontFamily:'JetBrains Mono,monospace',fontWeight:700,color:col}}>{score}%</span></div><div style={{height:6,background:'var(--b1)',borderRadius:3,overflow:'hidden',border:'1px solid var(--b2)'}}><div style={{height:'100%',width:`${score}%`,background:col,borderRadius:3,transition:'width 1s'}}/></div><div style={{display:'flex',justifyContent:'space-between',fontSize:10,color:'var(--t4)',marginTop:3}}><span>0%</span><span>80% threshold</span><span>100%</span></div></div>}
  </div>);
}
export default function Fingerprint({lang,Icon}){
  const t=L[lang]||L.en;
  const[query,setQuery]=useState('');
  const[results,setResults]=useState(null);
  const[loading,setLoading]=useState(false);
  const[scanning,setScanning]=useState(false);
  const[score,setScore]=useState(0);
  const fileRef=useRef(null);
  async function search(){const q=(query).trim();if(!q)return;setLoading(true);setResults(null);try{setResults(await api.accusedSearch(q));}catch(e){console.error(e);}setLoading(false);}
  function simulateScan(){setScanning(true);setScore(0);setTimeout(()=>{setScanning(false);const s=Math.floor(Math.random()*35+60);setScore(s);setQuery(`KA-SIM-${Date.now().toString().slice(-6)}`);},4200);}
  return(<div>
    <div className="page-header"><div className="page-eyebrow">Module 6 — Forensic Intelligence · AFIS Integration</div><div className="page-title">{t.title}</div><div className="page-sub">{t.sub}</div></div>
    <div style={{display:'grid',gridTemplateColumns:'270px 1fr',gap:20}}>
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        <div className="card"><div className="card-title" style={{marginBottom:14}}><Icon name="Fingerprint"/>AFIS Scanner</div><Scanner scanning={scanning} score={score} onScan={()=>{setScanning(false);simulateScan();}}/><div style={{marginTop:12,display:'flex',gap:8}}><button className="btn btn-primary" style={{flex:1,fontSize:12}} onClick={simulateScan} disabled={scanning}><Icon name="Scan"/>{scanning?'Scanning...':'Simulate Scan'}</button></div>{score>80&&<div className="info-box" style={{marginTop:10,background:'var(--grn-bg)',borderColor:'#9AE6B4',fontSize:12}}><strong>Action:</strong> Match above 80% threshold. Initiate formal verification and record in CCTNS.</div>}</div>
        <div className="card"><div className="card-title" style={{marginBottom:10}}><Icon name="Info"/>Demo AFIS References</div><div style={{fontSize:10.5,color:'var(--t3)',marginBottom:8}}>Click to populate search field</div>{DEMO.map((ref,i)=><div key={i} onClick={()=>setQuery(ref)} style={{padding:'5px 9px',borderRadius:6,background:'var(--elevated)',border:'1px solid var(--b1)',fontSize:11,fontFamily:'JetBrains Mono,monospace',color:'var(--gov-navy)',cursor:'pointer',marginBottom:5}} onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--gov-red)';}} onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--b1)';}}>{ref}</div>)}</div>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:14}}>
        <div className="card"><div className="card-title" style={{marginBottom:14}}><Icon name="Search"/>AFIS / Criminal Record Search</div><div style={{display:'flex',gap:10}}><div style={{position:'relative',flex:1}}><input className="input" value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.placeholder} onKeyDown={e=>e.key==='Enter'&&search()} style={{paddingLeft:38}}/><Icon name="Fingerprint" size={14} style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',color:'var(--t3)'}}/></div><button className="btn btn-primary" onClick={search} disabled={loading||!query.trim()}><Icon name="Search"/>{t.search}</button><button className="btn btn-ghost" onClick={()=>{setQuery('');setResults(null);setScore(0);}}><Icon name="RefreshCw"/></button></div></div>
        {loading&&<div className="card" style={{textAlign:'center',padding:40}}><div className="spinner" style={{margin:'0 auto 14px'}}/><div style={{fontSize:13,color:'var(--t3)'}}>Querying Karnataka Police AFIS...</div></div>}
        {results&&!loading&&<div className="card"><div className="card-header"><div className="card-title"><Icon name="ClipboardList"/>Results</div><span className="badge badge-navy">{results.count||0} records</span></div>{!results.count||results.count===0?<div className="empty"><Icon name="Fingerprint" size={36}/><h3>No Records Found</h3><p>No criminal records matched this fingerprint reference.</p></div>:<div className="table-wrap"><table><thead><tr><th>Crime No.</th><th>Crime Type</th><th>Gravity</th><th>Date</th><th>Status</th></tr></thead><tbody>{(results.results||[]).map((r,i)=><tr key={i}><td className="td-mono td-bold">{r.CrimeNo}</td><td>{r.CrimeType}</td><td><span className={`badge ${r.Gravity==='Heinous'?'badge-red':r.Gravity==='Non-Heinous'?'badge-amber':'badge-blue'}`}>{r.Gravity}</span></td><td className="td-mono">{r.CrimeRegisteredDate}</td><td><span className={`badge ${r.Status?.includes('Charge')?'badge-green':'badge-navy'}`}>{r.Status}</span></td></tr>)}</tbody></table></div>}</div>}
        {!results&&!loading&&<div className="card empty"><Icon name="Fingerprint" size={44}/><h3>AFIS Fingerprint Intelligence</h3><p>Enter an AFIS reference number, accused name, or FIR number to search criminal records. Use the scanner to simulate a fingerprint match.</p></div>}
      </div>
    </div>
  </div>);
}
