import React,{useState,useRef,useEffect,useCallback}from'react';
import{api}from'../../services/api';
import{speakText,startRecognition,matchCommand,exportChatToPDF,HELP_TEXT}from'../../services/voiceControl';

const INTENT_META={COUNT:{label:'Count Query',color:'#2B6CB0',bg:'#EBF8FF'},TREND:{label:'Trend Analysis',color:'#276749',bg:'#F0FFF4'},COMPARE:{label:'Comparison',color:'#6B46C1',bg:'#FAF5FF'},ACCUSED:{label:'Case Details',color:'#B7791F',bg:'#FFFBEB'},LOCATION:{label:'Location',color:'#2C7A7B',bg:'#E6FFFA'},TEMPORAL:{label:'Time-based',color:'#744210',bg:'#FEFCBF'},LIST:{label:'Record Search',color:'#1A365D',bg:'#EBF8FF'},ANALYSIS:{label:'Deep Analysis',color:'#63171B',bg:'#FFF5F5'},SUMMARY:{label:'Summary',color:'#1A202C',bg:'#F7FAFC'},HELP:{label:'Help',color:'#553C9A',bg:'#FAF5FF'}};
const SUGG={en:['How many total crime cases?','Compare all crime types','Is crime increasing?','Cyber crimes in 2025','Heinous crimes recently','Crime summary 2025'],kn:['ಒಟ್ಟು ಅಪರಾಧ ಎಷ್ಟು?','ಎಲ್ಲ ಅಪರಾಧ ಹೋಲಿಸಿ','ಅಪರಾಧ ಹೆಚ್ಚಾಗಿದೆಯೇ?','ಸೈಬರ್ ಕ್ರೈಂ 2025'],hi:['कुल अपराध कितने?','सभी अपराध तुलना','अपराध बढ़ रहा है?','साइबर अपराध 2025']};
const QUICK=[{icon:'BarChart2',label:'Crime Count',query:'How many total crime cases are in the database?'},{icon:'Activity',label:'Trend',query:'Is crime increasing or decreasing in Karnataka?'},{icon:'Filter',label:'Compare All',query:'Compare all crime types with real counts and percentages'},{icon:'Zap',label:'Cyber 2025',query:'How many cyber crime cases in 2025?'},{icon:'AlertTriangle',label:'Heinous',query:'Show heinous crimes registered recently'},{icon:'TrendingUp',label:'Summary 2025',query:'Give me a full crime summary for Karnataka in 2025'},{icon:'Eye',label:'Chargesheet Rate',query:'Which crime type has the lowest chargesheet rate?'},{icon:'Target',label:'Drug Cases',query:'Show narcotics and drug cases 2024 2025'}];
const INIT={
  en:`I am **SAKSHI** — Karnataka Police Crime Intelligence System.\n\nI understand your **intent** — counts, trends, comparisons, deep analysis, or case details.\n\nI query **real Karnataka Police FIR records** in real time.\n\n_Use the microphone to speak or give voice commands like "go to heatmap", "switch to Kannada", or "export PDF"._`,
  kn:`ನಾನು **SAKSHI** — ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಅಪರಾಧ ಬುದ್ಧಿಮತ್ತೆ ವ್ಯವಸ್ಥೆ.\n\nನಾನು ನಿಮ್ಮ ಉದ್ದೇಶ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತೇನೆ: ಎಣಿಕೆ, ಪ್ರವೃತ್ತಿ, ಹೋಲಿಕೆ, ವಿಶ್ಲೇಷಣೆ.\n\nನೈಜ Karnataka Police FIR ದಾಖಲೆಗಳನ್ನು ಪ್ರಶ್ನಿಸುತ್ತೇನೆ.`,
  hi:`मैं **SAKSHI** हूँ — कर्नाटक पुलिस अपराध बुद्धिमत्ता प्रणाली.\n\nमैं आपका उद्देश्य समझता हूँ: गिनती, प्रवृत्ति, तुलना, विश्लेषण.\n\n**वास्तविक Karnataka Police FIR रिकॉर्ड** से डेटा।`,
};

function renderMD(text){
  return(text||'').replace(/\*\*(.+?)\*\*/g,'<strong style="color:var(--t1);font-weight:700">$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/_(.+?)_/g,'<span style="color:var(--t3);font-style:italic">$1</span>').replace(/`(.+?)`/g,'<code style="font-family:JetBrains Mono,monospace;background:var(--elevated);padding:1px 5px;border-radius:3px;font-size:11px;color:var(--gov-red)">$1</code>').replace(/\n\n/g,'</p><p style="margin-top:9px">').replace(/\n• /g,'</p><p style="margin-top:5px;padding-left:16px;position:relative"><span style="position:absolute;left:2px;color:var(--gov-red);font-weight:700">›</span>').replace(/\n(\d+)\. /g,'</p><p style="margin-top:6px;padding-left:20px;position:relative"><span style="position:absolute;left:0;color:var(--gov-red);font-weight:700;font-family:JetBrains Mono,monospace;font-size:11px">$1.</span>').replace(/\n/g,'<br/>');
}

function MsgBubble({msg,Icon}){
  const isAI=msg.role==='ai';
  const meta=INTENT_META[msg.intent];
  return(
    <div className={`msg-row ${msg.role}`}>
      <div className={`msg-avatar ${msg.role}`}>{isAI?<Icon name="Shield" size={15}/>:<Icon name="User" size={14}/>}</div>
      <div style={{maxWidth:'80%'}}>
        {isAI&&meta&&<div style={{display:'inline-flex',alignItems:'center',gap:5,marginBottom:7,padding:'2px 10px',borderRadius:20,background:meta.bg,border:`1px solid ${meta.color}28`,fontSize:10,fontWeight:700,color:meta.color,letterSpacing:'0.04em'}}><span style={{width:5,height:5,borderRadius:'50%',background:meta.color,display:'inline-block'}}/>{meta.label}</div>}
        <div className={`msg-bubble ${msg.role}`}>
          {isAI?<div style={{lineHeight:1.8}} dangerouslySetInnerHTML={{__html:`<p>${renderMD(msg.content)}</p>`}}/>:<div style={{lineHeight:1.65}}>{msg.content}</div>}
          {isAI&&msg.insights?.length>0&&<div style={{marginTop:12,display:'flex',flexDirection:'column',gap:6}}>{msg.insights.map((ins,i)=>{const cfg={warning:{bg:'#FFFBEB',border:'#F6E05E',color:'#B7791F',icon:'AlertTriangle'},alert:{bg:'#FFF5F5',border:'#FEB2B2',color:'#C53030',icon:'AlertTriangle'},success:{bg:'#F0FFF4',border:'#9AE6B4',color:'#276749',icon:'Check'},info:{bg:'#EBF8FF',border:'#90CDF4',color:'#2B6CB0',icon:'Info'}}[ins.type]||{bg:'#F7FAFC',border:'#CBD5E0',color:'#4A5568',icon:'Info'};return(<div key={i} style={{display:'flex',alignItems:'flex-start',gap:8,padding:'8px 12px',borderRadius:8,fontSize:12,background:cfg.bg,border:`1px solid ${cfg.border}`,color:cfg.color}}><Icon name={cfg.icon} size={12} style={{flexShrink:0,marginTop:1}}/><span>{ins.text}</span></div>);})}</div>}
          {isAI&&msg.samples?.length>0&&<div style={{marginTop:12,borderRadius:8,overflow:'hidden',border:'1px solid var(--b2)'}}><div style={{background:'var(--gov-navy)',padding:'7px 12px',fontSize:10,fontWeight:700,color:'rgba(255,255,255,0.85)',textTransform:'uppercase',letterSpacing:'0.06em',display:'flex',justifyContent:'space-between'}}><span>FIR Records</span><span style={{color:'rgba(200,150,12,0.9)'}}>{msg.displayTotal} found</span></div><table style={{width:'100%',borderCollapse:'collapse'}}><tbody>{msg.samples.slice(0,6).map((s,i)=>(<tr key={i} style={{borderTop:'1px solid var(--b1)',background:i%2===0?'white':'#fafafa'}}><td style={{padding:'7px 10px',fontFamily:'JetBrains Mono,monospace',fontSize:10.5,fontWeight:600,color:'var(--gov-navy)'}}>{s.crimeNo||s.CrimeNo}</td><td style={{padding:'7px 10px',color:'var(--t2)',fontSize:11}}>{s.crimeType||s.CrimeType}</td><td style={{padding:'7px 10px',fontFamily:'JetBrains Mono,monospace',fontSize:10.5,color:'var(--t3)'}}>{s.date||s.CrimeRegisteredDate}</td><td style={{padding:'7px 10px'}}><span style={{fontSize:9.5,padding:'2px 7px',borderRadius:20,fontWeight:700,background:(s.gravity||s.Gravity)==='Heinous'?'#FFF5F5':'var(--elevated)',color:(s.gravity||s.Gravity)==='Heinous'?'#C53030':'var(--t3)',border:'1px solid var(--b2)'}}>{s.gravity||s.Gravity}</span></td></tr>))}</tbody></table>{msg.displayTotal&&parseInt(msg.displayTotal)>6&&<div style={{padding:'6px 12px',background:'var(--elevated)',fontSize:10.5,color:'var(--t3)',borderTop:'1px solid var(--b1)',fontStyle:'italic'}}>Showing 6 of {msg.displayTotal} records</div>}</div>}
          {isAI&&msg.displayTotal&&<div style={{marginTop:8,display:'flex',alignItems:'center',gap:6,fontSize:10,color:'var(--t4)',fontFamily:'JetBrains Mono,monospace'}}><Icon name="Database" size={10}/>{msg.displayTotal} records · KSP FIR · {msg.time}</div>}
        </div>
        {!isAI&&<div className="msg-meta">{msg.time}</div>}
      </div>
    </div>
  );
}

function VoiceWave({active,color='var(--gov-red)'}){
  return(<div style={{display:'flex',alignItems:'center',gap:2.5,height:18}}>{[3,7,12,16,12,8,4,9,14,10,6,3].map((h,i)=>(<div key={i} style={{width:2.5,borderRadius:2,background:active?color:'var(--b2)',height:active?h:3,transition:'height 0.12s',animation:active?`wv${i%4} ${0.42+i*0.05}s ease-in-out infinite alternate`:'none'}}/>))}<style>{`@keyframes wv0{to{height:3px}}@keyframes wv1{to{height:10px}}@keyframes wv2{to{height:5px}}@keyframes wv3{to{height:8px}}`}</style></div>);
}

export default function Chat({roleData,lang,ttsEnabled,Icon,onNavigate,onLangChange}){
  const mkInit=()=>({role:'ai',intent:'HELP',content:INIT[lang]||INIT.en,time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),samples:[],insights:[]});
  const[messages,setMessages]=useState([mkInit()]);
  const[input,setInput]=useState('');
  const[loading,setLoading]=useState(false);
  const[vs,setVs]=useState('idle');
  const[showQuick,setShowQuick]=useState(true);
  const[cmdFb,setCmdFb]=useState('');
  const bottomRef=useRef(null);
  const inputRef=useRef(null);
  const recRef=useRef(null);
  const ttsRef=useRef(ttsEnabled);
  useEffect(()=>{ttsRef.current=ttsEnabled;},[ttsEnabled]);
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:'smooth'});},[messages]);
  useEffect(()=>{setMessages([mkInit()]);setShowQuick(true);},[lang]);

  const speak=useCallback((text,dl)=>{if(!ttsRef.current)return;speakText(text,dl||lang,{rate:1.15,pitch:1.05,onStart:()=>setVs('speaking'),onEnd:()=>setVs('idle')});},[lang]);

  const handleCmd=useCallback((cmd)=>{
    if(cmd.type==='navigate'){
      const labels={dashboard:'Command Center',chat:'Crime Intelligence',heatmap:'Threat Heatmap',network:'Criminal Network',forecasting:'Forecasting',offender:'Offender Profiling',fingerprint:'Fingerprint',cases:'Case Search',financial:'Financial Crime',sociological:'Sociological Insights',audit:'Audit Log'};
      const fb=`Navigating to ${labels[cmd.value]||cmd.value}`;
      setCmdFb(fb);if(ttsRef.current)speakText(fb,lang,{rate:1.2});
      setTimeout(()=>{onNavigate?.(cmd.value);setCmdFb('');},700);
    }else if(cmd.type==='action'){
      if(cmd.value==='export_pdf'){exportChatToPDF(messages,roleData?.label||'Officer',lang);setCmdFb('Exporting to PDF...');setTimeout(()=>setCmdFb(''),2000);}
      else if(cmd.value==='clear_chat'){setMessages([mkInit()]);setShowQuick(true);setCmdFb('Chat cleared');setTimeout(()=>setCmdFb(''),1500);}
      else if(cmd.value.startsWith('lang_')){onLangChange?.(cmd.value.split('_')[1]);}
      else if(cmd.value==='help'){const h={role:'ai',intent:'HELP',content:HELP_TEXT[lang]||HELP_TEXT.en,time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),samples:[],insights:[]};setMessages(p=>[...p,h]);speak(HELP_TEXT[lang]||HELP_TEXT.en,lang);}
    }else{sendMsg(cmd.value);}
  },[messages,lang,roleData,onNavigate,onLangChange,speak]);

  const startListen=useCallback(()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR){alert('Use Google Chrome for voice input.');return;}
    window.speechSynthesis.cancel();setVs('listening');
    const rec=startRecognition(lang,(tr,isFinal)=>{setInput(tr);if(isFinal){rec?.stop?.();const cmd=matchCommand(tr,lang);if(cmd.type!=='query'){setVs('command');handleCmd(cmd);}else{setVs('processing');sendMsg(tr);}}},()=>{if(vs==='listening')setVs('idle');});
    recRef.current=rec;
  },[lang,vs,handleCmd]);

  const sendMsg=useCallback(async(text)=>{
    const q=(text||input).trim();if(!q||loading)return;
    setInput('');setShowQuick(false);window.speechSynthesis.cancel();
    setMessages(p=>[...p,{role:'user',content:q,time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}]);
    setLoading(true);setVs('processing');
    try{
      const hist=messages.slice(-10).map(m=>({role:m.role==='ai'?'assistant':'user',content:m.content}));
      const res=await api.voiceQuery(q,lang,hist);
      const rt=res?.response?.text||'No data found.';
      const dl=res?.detectedLanguage||lang;
      setMessages(p=>[...p,{role:'ai',content:rt,intent:res?.intent,insights:res?.insights||[],samples:res?.crimeDataFetched?.samples||[],displayTotal:res?.crimeDataFetched?.displayTotal,dl,time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}]);
      setLoading(false);setVs('idle');
      if(ttsRef.current)setTimeout(()=>speak(rt,dl),200);
    }catch{
      setMessages(p=>[...p,{role:'ai',content:'Error querying database. Please try again.',time:new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),samples:[],insights:[]}]);
      setLoading(false);setVs('idle');
    }
    inputRef.current?.focus();
  },[input,loading,messages,lang,speak]);

  const L={en:{title:'Crime Intelligence Interface',placeholder:'Ask anything — crime data, trends, cases, or give a voice command...',send:'Send',clear:'Clear',export:'Export PDF',thinking:'Querying Karnataka Police FIR database...'},kn:{title:'ಅಪರಾಧ ಬುದ್ಧಿಮತ್ತೆ',placeholder:'ಪ್ರಶ್ನೆ ಕೇಳಿ ಅಥವಾ ಧ್ವನಿ ಆದೇಶ ನೀಡಿ...',send:'ಕಳುಹಿಸಿ',clear:'ತೆರವು',export:'PDF ರಫ್ತು',thinking:'FIR ಡೇಟಾಬೇಸ್ ಪ್ರಶ್ನಿಸುತ್ತಿದ್ದೇನೆ...'},hi:{title:'अपराध बुद्धिमत्ता',placeholder:'कुछ भी पूछें या वॉइस कमांड दें...',send:'भेजें',clear:'साफ',export:'PDF निर्यात',thinking:'डेटाबेस क्वेरी हो रही है...'}};
  const ll=L[lang]||L.en;
  const isListening=vs==='listening';
  const sugg=SUGG[lang]||SUGG.en;
  const vc=vs==='listening'?'#C53030':vs==='speaking'?'#276749':vs==='command'?'#C8960C':'#0A2A5E';

  return(
    <div>
      <div className="page-header" style={{marginBottom:14}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
          <div>
            <div className="page-eyebrow">Module 1 — Conversational Intelligence · Context-Aware · PDF Export · Voice Control</div>
            <div className="page-title">{ll.title}</div>
            <div className="page-sub">Intent-aware · Real FIR data · EN / ಕನ್ನಡ / हिंदी · Global voice commands</div>
          </div>
          <div style={{display:'flex',gap:8}}>
            <button className="btn btn-ghost" onClick={()=>exportChatToPDF(messages,roleData?.label||'Officer',lang)}><Icon name="Download"/>{ll.export}</button>
            <button className="btn btn-ghost" onClick={()=>{window.speechSynthesis.cancel();setMessages([mkInit()]);setShowQuick(true);}}><Icon name="RefreshCw"/>{ll.clear}</button>
          </div>
        </div>
      </div>
      {cmdFb&&<div style={{marginBottom:10,padding:'9px 16px',borderRadius:8,background:'rgba(200,150,12,0.1)',border:'1px solid rgba(200,150,12,0.3)',fontSize:12.5,color:'#B7791F',fontWeight:600,display:'flex',alignItems:'center',gap:8}}><Icon name="Zap" size={13}/>{cmdFb}</div>}
      <div className="card" style={{padding:0,display:'flex',flexDirection:'column',height:'calc(100vh - 265px)',overflow:'hidden'}}>
        {showQuick&&<div style={{padding:'11px 16px',borderBottom:'1px solid var(--b1)',background:'var(--gov-cream,#F8F6F1)'}}>
          <div style={{fontSize:10,fontWeight:700,color:'var(--t4)',textTransform:'uppercase',letterSpacing:'0.1em',marginBottom:8}}>Quick Actions</div>
          <div style={{display:'flex',gap:7,flexWrap:'wrap'}}>
            {QUICK.map((a,i)=><button key={i} onClick={()=>sendMsg(a.query)} onMouseEnter={e=>{e.currentTarget.style.borderColor='var(--gov-red)';e.currentTarget.style.color='var(--gov-red)';e.currentTarget.style.background='var(--gov-red-lt)';}} onMouseLeave={e=>{e.currentTarget.style.borderColor='var(--b2)';e.currentTarget.style.color='var(--t2)';e.currentTarget.style.background='white';}} style={{display:'flex',alignItems:'center',gap:6,padding:'6px 12px',borderRadius:8,border:'1px solid var(--b2)',background:'white',color:'var(--t2)',cursor:'pointer',fontSize:11.5,fontWeight:500,transition:'all 0.15s'}}><Icon name={a.icon} size={12}/>{a.label}</button>)}
          </div>
        </div>}
        <div className="chat-messages" style={{flex:1,overflowY:'auto'}}>
          {messages.map((m,i)=><MsgBubble key={i} msg={m} Icon={Icon}/>)}
          {loading&&<div className="msg-row ai"><div className="msg-avatar ai"><Icon name="Shield" size={15}/></div><div className="msg-bubble ai" style={{display:'flex',alignItems:'center',gap:12}}><VoiceWave active={true}/><span style={{color:'var(--t3)',fontSize:13}}>{ll.thinking}</span></div></div>}
          <div ref={bottomRef}/>
        </div>
        <div style={{padding:'8px 16px',borderTop:'1px solid var(--b1)',background:'white'}}>
          <div style={{display:'flex',gap:6,overflowX:'auto',paddingBottom:2}}>
            <span style={{fontSize:9.5,color:'var(--t4)',fontWeight:700,alignSelf:'center',flexShrink:0,textTransform:'uppercase',letterSpacing:'0.06em'}}>Try:</span>
            {sugg.slice(0,5).map((s,i)=><button key={i} className="chip" onClick={()=>sendMsg(s)} style={{flexShrink:0}}>{s}</button>)}
          </div>
        </div>
        <div style={{padding:'12px 16px',background:'white',borderTop:'1px solid var(--b1)'}}>
          <div style={{display:'flex',gap:8,alignItems:'center'}}>
            <button onClick={isListening?()=>{recRef.current?.stop?.();setVs('idle');}:startListen} disabled={loading||vs==='processing'||vs==='speaking'} title={isListening?'Stop':'Voice command or question'} style={{width:44,height:44,borderRadius:'50%',border:'none',cursor:'pointer',flexShrink:0,display:'flex',alignItems:'center',justifyContent:'center',background:isListening?'#C53030':vs==='command'?'#C8960C':'var(--gov-red)',color:'white',transition:'all 0.2s',boxShadow:isListening?'0 0 0 6px rgba(197,48,48,0.25)':'var(--shadow-md)',animation:isListening?'voicePulse 1s ease-in-out infinite':'none'}}><Icon name={isListening?'MicOff':'Mic'} size={18}/></button>
            <div style={{flex:1,position:'relative'}}>
              <input ref={inputRef} className="input" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&input.trim()){e.preventDefault();sendMsg(input);}}} placeholder={isListening?'Listening...':ll.placeholder} disabled={loading||isListening} style={{paddingRight:40}}/>
              {input&&<button onClick={()=>setInput('')} style={{position:'absolute',right:10,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',color:'var(--t4)',cursor:'pointer',fontSize:18,lineHeight:1}}>×</button>}
            </div>
            <button className="btn btn-primary" onClick={()=>sendMsg(input)} disabled={loading||!input.trim()||isListening} style={{height:44,paddingInline:20}}><Icon name="Send"/>{ll.send}</button>
          </div>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}>
            {vs!=='idle'?<div style={{display:'flex',alignItems:'center',gap:7,fontSize:11.5,color:vc,fontWeight:500}}><VoiceWave active={vs==='listening'||vs==='speaking'} color={vc}/>{vs==='listening'?'Listening...':vs==='speaking'?'Speaking...':vs==='command'?'Executing command...':'Analyzing...'}</div>:<div/>}
            <div style={{fontSize:10,color:'var(--t4)'}}>Mic: question or voice command · Enter to send · PDF export available</div>
          </div>
        </div>
      </div>
      <style>{`@keyframes voicePulse{0%,100%{box-shadow:0 0 0 0 rgba(197,48,48,0.4)}50%{box-shadow:0 0 0 10px rgba(197,48,48,0)}}`}</style>
    </div>
  );
}
