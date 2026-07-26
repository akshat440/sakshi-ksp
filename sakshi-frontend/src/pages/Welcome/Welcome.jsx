import React,{useState,useEffect,useRef}from'react';
import{ROLES,LANG_MAP}from'../../services/roles';
import{speakText}from'../../services/voiceControl';

const C={
  en:{greeting:"Hello! I'm Priya.",intro:'Your Karnataka Police crime intelligence guide.',guide:[{icon:'MessageSquare',title:'Ask naturally',desc:'"How many cyber crimes in 2025?" — type or speak'},{icon:'BarChart2',title:'Real FIR data',desc:'Live records from Karnataka Police database'},{icon:'Bell',title:'Smart insights',desc:'Trends, anomalies, risk scores, predictions'},{icon:'Map',title:'Crime heatmaps',desc:'Visual hotspots across 38 Karnataka districts'}],selectRole:'Select your role',proceed:'Enter Platform',voiceGreet:"Hello! I'm Priya, your Karnataka Police crime intelligence assistant. Please select your role to get started.",bye:'Welcome! Starting your session now.'},
  kn:{greeting:'ನಮಸ್ಕಾರ! ನಾನು ಪ್ರಿಯಾ.',intro:'ಕರ್ನಾಟಕ ಪೊಲೀಸ್‌ಗಾಗಿ ನಿಮ್ಮ ಅಪರಾಧ ಬುದ್ಧಿಮತ್ತೆ ಮಾರ್ಗದರ್ಶಿ.',guide:[{icon:'MessageSquare',title:'ಕನ್ನಡದಲ್ಲಿ ಕೇಳಿ',desc:'"ಸೈಬರ್ ಕ್ರೈಂ ಎಷ್ಟಿವೆ?" — ಟೈಪ್ ಅಥವಾ ಮಾತನಾಡಿ'},{icon:'BarChart2',title:'ನೈಜ FIR ಡೇಟಾ',desc:'ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಡೇಟಾಬೇಸ್‌ನಿಂದ ನೇರ ದಾಖಲೆಗಳು'},{icon:'Bell',title:'ಒಳನೋಟಗಳು',desc:'ಪ್ರವೃತ್ತಿ, ವಿಚಲನ, ಅಪಾಯ ಸ್ಕೋರ್'},{icon:'Map',title:'ಅಪರಾಧ ಹಾಟ್‌ಸ್ಪಾಟ್',desc:'38 ಜಿಲ್ಲೆಗಳ ದೃಶ್ಯ ನಕ್ಷೆ'}],selectRole:'ನಿಮ್ಮ ಪಾತ್ರ ಆರಿಸಿ',proceed:'ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ತೆರೆಯಿರಿ',voiceGreet:'ನಮಸ್ಕಾರ! ನಾನು ಪ್ರಿಯಾ. ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಅಪರಾಧ ಬುದ್ಧಿಮತ್ತೆ ಸಹಾಯಕ. ನಿಮ್ಮ ಪಾತ್ರ ಆರಿಸಿ.',bye:'ಸ್ವಾಗತ! ನಿಮ್ಮ ಸೆಶನ್ ಪ್ರಾರಂಭಿಸುತ್ತಿದ್ದೇನೆ.'},
  hi:{greeting:'नमस्ते! मैं प्रिया हूँ।',intro:'कर्नाटक पुलिस के लिए आपकी अपराध बुद्धिमत्ता मार्गदर्शक।',guide:[{icon:'MessageSquare',title:'हिंदी में पूछें',desc:'"2025 में साइबर अपराध कितने?" — टाइप या बोलें'},{icon:'BarChart2',title:'असली FIR डेटा',desc:'कर्नाटक पुलिस डेटाबेस से सीधे रिकॉर्ड'},{icon:'Bell',title:'स्मार्ट अंतर्दृष्टि',desc:'रुझान, विसंगतियाँ, जोखिम स्कोर'},{icon:'Map',title:'अपराध हॉटस्पॉट',desc:'38 जिलों का दृश्य मानचित्र'}],selectRole:'भूमिका चुनें',proceed:'प्लेटफॉर्म खोलें',voiceGreet:'नमस्ते! मैं प्रिया हूँ। कर्नाटक पुलिस अपराध बुद्धिमत्ता सहायक। शुरू करने के लिए अपनी भूमिका चुनें।',bye:'स्वागत है! आपका सत्र शुरू हो रहा है।'},
};

const ACCESS_LABELS={dashboard:'Command Center',chat:'AI Intelligence',heatmap:'Crime Heatmap',network:'Criminal Network',forecasting:'Forecasting',offender:'Offender Profile',cases:'Case Search'};

function PriyaCharacter({speaking}){
  const[blink,setBlink]=useState(false);
  const[mouth,setMouth]=useState('closed');
  useEffect(()=>{const iv=setInterval(()=>setBlink(b=>!b),3500);return()=>clearInterval(iv);},[]);
  useEffect(()=>{if(speaking){const iv=setInterval(()=>setMouth(m=>m==='open'?'closed':'open'),160);return()=>{clearInterval(iv);setMouth('closed');};}else setMouth('closed');},[speaking]);
  return(
    <svg width="150" height="165" viewBox="0 0 150 165" xmlns="http://www.w3.org/2000/svg">
      <rect x="40" y="105" width="70" height="60" rx="9" fill="#1a3a6b"/>
      <ellipse cx="75" cy="165" rx="50" ry="16" fill="#122a50"/>
      <polygon points="64,105 75,122 86,105" fill="#c8960c"/>
      <circle cx="58" cy="117" r="7" fill="#c8960c"/>
      <text x="58" y="120.5" textAnchor="middle" fontSize="6" fill="#1a3a6b" fontWeight="bold">KSP</text>
      <rect x="67" y="95" width="16" height="13" rx="4" fill="#c8956a"/>
      <ellipse cx="75" cy="76" rx="33" ry="35" fill="#c8956a"/>
      <path d="M42 66 Q44 36 75 34 Q106 36 108 66 Q101 50 75 48 Q49 50 42 66Z" fill="#1a0800"/>
      <ellipse cx="75" cy="35" rx="18" ry="11" fill="#1a0800"/>
      <circle cx="75" cy="26" r="5" fill="#1a0800"/>
      <path d="M42 66 Q35 82 37 97 Q42 87 44 78Z" fill="#1a0800"/>
      <path d="M108 66 Q115 82 113 97 Q108 87 106 78Z" fill="#1a0800"/>
      <circle cx="75" cy="58" r="3" fill="#c0392b"/>
      <path d="M54 66 Q62 62 68 65" stroke="#1a0800" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <path d="M82 65 Q88 62 96 66" stroke="#1a0800" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <ellipse cx="62" cy="73" rx="7" ry={blink?1:5.5} fill="white"/>
      <ellipse cx="88" cy="73" rx="7" ry={blink?1:5.5} fill="white"/>
      {!blink&&<><circle cx="62" cy="74" r="4" fill="#2d1200"/><circle cx="88" cy="74" r="4" fill="#2d1200"/><circle cx="60" cy="72" r="1.3" fill="white"/><circle cx="86" cy="72" r="1.3" fill="white"/></>}
      <path d="M73 81 Q75 87 77 81" stroke="#a07248" strokeWidth="1.4" fill="none"/>
      {mouth==='open'?<path d="M63 93 Q75 103 87 93 Q75 100 63 93Z" fill="#a03050"/>:<path d="M63 92 Q75 100 87 92" stroke="#a03050" strokeWidth="2" fill="none" strokeLinecap="round"/>}
      <circle cx="41" cy="78" r="4" fill="#c8960c"/>
      <line x1="41" y1="82" x2="41" y2="88" stroke="#c8960c" strokeWidth="1.8"/>
      <circle cx="41" cy="90" r="2.5" fill="#c8960c"/>
      <circle cx="109" cy="78" r="4" fill="#c8960c"/>
      <line x1="109" y1="82" x2="109" y2="88" stroke="#c8960c" strokeWidth="1.8"/>
      <circle cx="109" cy="90" r="2.5" fill="#c8960c"/>
      <text x="51" y="113" fontSize="9" fill="#c8960c">★</text>
      <text x="92" y="113" fontSize="9" fill="#c8960c">★</text>
    </svg>
  );
}

function Counter({to,suffix='',delay=0}){
  const[v,setV]=useState(0);
  useEffect(()=>{const t=setTimeout(()=>{let n=0;const step=to/35;const iv=setInterval(()=>{n=Math.min(n+step,to);setV(Math.round(n));if(n>=to)clearInterval(iv);},35);return()=>clearInterval(iv);},delay);return()=>clearTimeout(t);},[to,delay]);
  return<span>{v.toLocaleString()}{suffix}</span>;
}

function Icon({name,size=16}){
  const P={
    MessageSquare:<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>,
    BarChart2:<><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></>,
    Bell:<><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>,
    Map:<><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></>,
    Check:<polyline points="20 6 9 17 4 12"/>,
    Shield:<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
  };
  return<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{P[name]||<circle cx="12" cy="12" r="10"/>}</svg>;
}

export default function Welcome({onEnter}){
  const[step,setStep]=useState(0);
  const[lang,setLang]=useState(null);
  const[role,setRole]=useState('SCRBAnalyst');
  const[speaking,setSpeaking]=useState(false);
  const[entering,setEntering]=useState(false);
  const[time,setTime]=useState(new Date());
  const spokenRef=useRef(false);
  const c=C[lang]||C.en;
  const roleData=ROLES[role];

  useEffect(()=>{const t=setInterval(()=>setTime(new Date()),1000);return()=>clearInterval(t);},[]);

  useEffect(()=>{
    if(step===1&&lang&&!spokenRef.current){
      spokenRef.current=true;
      const go=()=>speakText(c.voiceGreet,lang,{rate:1.12,pitch:1.08,onStart:()=>setSpeaking(true),onEnd:()=>setSpeaking(false)});
      if(!window.speechSynthesis.getVoices().length){window.speechSynthesis.onvoiceschanged=go;setTimeout(go,500);}
      else setTimeout(go,350);
    }
  },[step,lang]);

  function selectLang(l){setLang(l);spokenRef.current=false;setStep(1);}
  function selectRole(r){
    setRole(r);window.speechSynthesis.cancel();
    const msgs={en:`You selected ${ROLES[r].label}.`,kn:`${ROLES[r].label} ಆಯ್ಕೆ ಮಾಡಿದ್ದೀರಿ.`,hi:`आपने ${ROLES[r].label} चुना।`};
    speakText(msgs[lang]||msgs.en,lang,{rate:1.12,onStart:()=>setSpeaking(true),onEnd:()=>setSpeaking(false)});
  }
  function enter(){
    window.speechSynthesis.cancel();setEntering(true);
    speakText(c.bye,lang,{rate:1.12,onStart:()=>setSpeaking(true),onEnd:()=>setSpeaking(false)});
    setTimeout(()=>onEnter('chat',role,lang),900);
  }

  return(
    <div style={{position:'fixed',inset:0,zIndex:1000,overflow:'hidden',background:'linear-gradient(135deg,#060F28 0%,#0D2050 50%,#081430 100%)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',opacity:entering?0:1,transition:'opacity 0.5s'}}>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}@keyframes glow{0%,100%{box-shadow:0 0 22px rgba(200,150,12,0.35)}50%{box-shadow:0 0 48px rgba(200,150,12,0.7)}}@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}.a0{animation:fadeUp 0.45s ease both}.a1{animation:fadeUp 0.45s ease 0.1s both}.a2{animation:fadeUp 0.45s ease 0.2s both}.a3{animation:fadeUp 0.45s ease 0.3s both}.lbtn:hover{border-color:rgba(200,150,12,0.8)!important;background:rgba(200,150,12,0.12)!important;transform:translateY(-4px)!important}.rbtn:hover{border-color:rgba(255,255,255,0.3)!important}.ebtn:hover{transform:translateY(-2px)!important;box-shadow:0 12px 32px rgba(200,150,12,0.6)!important}`}</style>
      <div style={{position:'absolute',top:0,left:0,right:0,height:5,background:'linear-gradient(90deg,#FF9933 33%,#fff 33% 66%,#138808 66%)'}}/>
      <div style={{position:'absolute',top:5,left:0,right:0,height:3,background:'linear-gradient(90deg,#8B0000 50%,#C8960C 50%)'}}/>
      <div style={{position:'absolute',top:16,right:20,textAlign:'right',fontFamily:'JetBrains Mono,monospace',color:'rgba(255,255,255,0.28)',fontSize:11}}>
        <div>{time.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</div>
        <div style={{fontSize:14,color:'rgba(255,255,255,0.4)',marginTop:1}}>{time.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})} IST</div>
      </div>

      {step===0&&(
        <div className="a0" style={{textAlign:'center',maxWidth:660,padding:'0 24px',width:'100%'}}>
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',marginBottom:28}}>
            <div style={{width:86,height:86,borderRadius:'50%',background:'white',display:'flex',alignItems:'center',justifyContent:'center',marginBottom:18,animation:'glow 3s ease-in-out infinite',boxShadow:'0 0 0 4px rgba(200,150,12,0.25)'}}>
              <Icon name="Shield" size={44}/>
            </div>
            <div style={{fontSize:44,fontWeight:800,color:'#fff',letterSpacing:'0.12em',textShadow:'0 2px 24px rgba(0,0,0,0.5)',marginBottom:6}}>SAKSHI</div>
            <div style={{fontSize:12.5,color:'rgba(255,255,255,0.5)',letterSpacing:'0.08em',textTransform:'uppercase'}}>Karnataka Police Intelligence Platform · 10 Modules</div>
          </div>
          <div style={{marginBottom:24}}>
            <div style={{fontSize:13,color:'rgba(200,150,12,0.85)',fontWeight:700,marginBottom:18,letterSpacing:'0.05em'}}>SELECT YOUR LANGUAGE · ಭಾಷೆ ಆರಿಸಿ · भाषा चुनें</div>
            <div style={{display:'flex',gap:14,justifyContent:'center',flexWrap:'wrap'}}>
              {[{code:'en',label:'English',sub:'Speak or type in English',flag:'🇬🇧'},{code:'kn',label:'ಕನ್ನಡ',sub:'ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ',flag:'⭐'},{code:'hi',label:'हिंदी',sub:'हिंदी में बोलें',flag:'🇮🇳'}].map(l=>(
                <button key={l.code} className="lbtn" onClick={()=>selectLang(l.code)} style={{padding:'18px 24px',borderRadius:13,cursor:'pointer',border:'2px solid rgba(200,150,12,0.25)',background:'rgba(255,255,255,0.05)',transition:'all 0.2s',minWidth:165,display:'flex',flexDirection:'column',alignItems:'center',gap:7}}>
                  <span style={{fontSize:24}}>{l.flag}</span>
                  <span style={{fontSize:18,fontWeight:800,color:'white'}}>{l.label}</span>
                  <span style={{fontSize:11,color:'rgba(255,255,255,0.4)',textAlign:'center'}}>{l.sub}</span>
                </button>
              ))}
            </div>
          </div>
          <div style={{display:'flex',gap:28,justifyContent:'center',paddingTop:18,borderTop:'1px solid rgba(255,255,255,0.06)'}}>
            {[{v:15000,s:'+',l:'FIR Records'},{v:38,s:'',l:'Districts'},{v:2075,s:'+',l:'Cases'},{v:10,s:'',l:'Modules'}].map((s,i)=>(
              <div key={i} style={{textAlign:'center'}}>
                <div style={{fontSize:21,fontWeight:800,color:'#C8960C',fontFamily:'JetBrains Mono,monospace'}}><Counter to={s.v} suffix={s.s} delay={i*130}/></div>
                <div style={{fontSize:9.5,color:'rgba(255,255,255,0.3)',textTransform:'uppercase',letterSpacing:'0.08em',marginTop:2}}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {step===1&&lang&&(
        <div style={{display:'flex',gap:32,alignItems:'flex-start',maxWidth:920,padding:'0 20px',width:'100%'}}>
          <div className="a0" style={{display:'flex',flexDirection:'column',alignItems:'center',gap:11,flexShrink:0,width:180}}>
            <div style={{animation:'float 4s ease-in-out infinite'}}><PriyaCharacter speaking={speaking}/></div>
            <div style={{textAlign:'center'}}>
              <div style={{fontSize:17,fontWeight:800,color:'white',marginBottom:3}}>{c.greeting}</div>
              <div style={{fontSize:11,color:'rgba(255,255,255,0.45)',lineHeight:1.55,maxWidth:155}}>{c.intro}</div>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:7,padding:'6px 14px',borderRadius:20,background:'rgba(200,150,12,0.1)',border:`1px solid rgba(200,150,12,${speaking?0.5:0.2})`,fontSize:11,color:speaking?'#C8960C':'rgba(255,255,255,0.35)',fontWeight:500,transition:'all 0.3s',minHeight:30}}>
              {speaking?'Speaking...':'Voice ready'}
            </div>
            <div style={{display:'flex',gap:5}}>
              {Object.entries(LANG_MAP).map(([code,l])=>(
                <button key={code} onClick={()=>{setLang(code);spokenRef.current=false;}} style={{padding:'4px 10px',borderRadius:20,cursor:'pointer',fontSize:11,fontWeight:600,transition:'all 0.15s',border:`1px solid ${lang===code?'rgba(200,150,12,0.7)':'rgba(255,255,255,0.12)'}`,background:lang===code?'rgba(200,150,12,0.16)':'transparent',color:lang===code?'#C8960C':'rgba(255,255,255,0.3)'}}>{l.label}</button>
              ))}
            </div>
          </div>
          <div style={{flex:1,display:'flex',flexDirection:'column',gap:13}}>
            <div className="a1">
              <div style={{fontSize:10.5,fontWeight:700,color:'rgba(200,150,12,0.75)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:9}}>{lang==='kn'?'ನಾನು ಏನು ಮಾಡಬಲ್ಲೆ':lang==='hi'?'मैं क्या कर सकती हूँ':'What Priya can do'}</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:9}}>
                {c.guide.map((g,i)=>(
                  <div key={i} style={{padding:'11px 13px',borderRadius:9,background:'rgba(255,255,255,0.04)',border:'1px solid rgba(255,255,255,0.07)',display:'flex',gap:9,alignItems:'flex-start'}}>
                    <Icon name={g.icon} size={16} style={{color:'rgba(200,150,12,0.8)',flexShrink:0,marginTop:1}}/>
                    <div><div style={{fontSize:12,fontWeight:700,color:'rgba(255,255,255,0.9)',marginBottom:2}}>{g.title}</div><div style={{fontSize:10.5,color:'rgba(255,255,255,0.38)',lineHeight:1.5}}>{g.desc}</div></div>
                  </div>
                ))}
              </div>
            </div>
            <div className="a2">
              <div style={{fontSize:10.5,fontWeight:700,color:'rgba(200,150,12,0.75)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:9}}>{c.selectRole}</div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                {Object.entries(ROLES).map(([key,r])=>{const sel=role===key;return(
                  <button key={key} className="rbtn" onClick={()=>selectRole(key)} style={{padding:'10px 12px',borderRadius:9,cursor:'pointer',textAlign:'left',outline:'none',border:`2px solid ${sel?r.color:'rgba(255,255,255,0.07)'}`,background:sel?`${r.color}1A`:'rgba(255,255,255,0.02)',transition:'all 0.2s'}}>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <div style={{width:26,height:26,borderRadius:6,background:sel?r.color:'rgba(255,255,255,0.09)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:800,color:'white',flexShrink:0}}>{r.badge}</div>
                      <div style={{flex:1}}>
                        <div style={{fontSize:12,fontWeight:700,color:sel?'white':'rgba(255,255,255,0.65)'}}>{r.label}</div>
                        <div style={{fontSize:9.5,color:'rgba(255,255,255,0.28)',marginTop:1}}>{r.dataScope==='state'?'State-wide':'District-level'}</div>
                      </div>
                      {sel&&<Icon name="Check" size={13} style={{color:r.color}}/>}
                    </div>
                    {sel&&r.restrictions.length>0&&<div style={{marginTop:5,fontSize:9.5,color:'rgba(255,160,60,0.75)'}}>⚠ {r.restrictions.length} module{r.restrictions.length>1?'s':''} restricted</div>}
                  </button>
                );})}
              </div>
            </div>
            <div className="a3" style={{display:'flex',gap:5,flexWrap:'wrap',padding:'9px 12px',background:'rgba(255,255,255,0.025)',borderRadius:9,border:'1px solid rgba(255,255,255,0.05)'}}>
              {Object.entries(roleData.access).map(([k,v])=>(
                <span key={k} style={{fontSize:10,padding:'3px 8px',borderRadius:20,fontWeight:600,background:v?'rgba(39,103,73,0.2)':'rgba(197,48,48,0.1)',color:v?'#6EE7A0':'rgba(255,100,100,0.55)',border:`1px solid ${v?'rgba(39,103,73,0.28)':'rgba(197,48,48,0.18)'}`}}>{v?'✓':'✗'} {ACCESS_LABELS[k]}</span>
              ))}
            </div>
            <button className="ebtn" onClick={enter} style={{padding:'14px 32px',borderRadius:11,border:'none',cursor:'pointer',background:'linear-gradient(135deg,#C8960C 0%,#E8B020 100%)',color:'#06112B',fontSize:14,fontWeight:800,letterSpacing:'0.04em',boxShadow:'0 6px 22px rgba(200,150,12,0.42)',display:'flex',alignItems:'center',justifyContent:'center',gap:10,transition:'all 0.2s'}}>
              <Icon name="Shield" size={16}/>{c.proceed}
            </button>
          </div>
        </div>
      )}
      <div style={{position:'absolute',bottom:12,fontSize:9.5,color:'rgba(255,255,255,0.15)',letterSpacing:'0.06em',textTransform:'uppercase',textAlign:'center'}}>Secure · Confidential · Official Use Only · Karnataka State Police © 2026</div>
    </div>
  );
}
