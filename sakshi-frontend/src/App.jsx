import React,{useState,useEffect,useRef,useCallback}from'react';
import Welcome from'./pages/Welcome/Welcome';
import Dashboard from'./pages/Dashboard/Dashboard';
import Chat from'./pages/Chat/Chat';
import HeatMap from'./pages/HeatMap/HeatMap';
import NetworkGraph from'./pages/NetworkGraph/NetworkGraph';
import Forecasting from'./pages/Forecasting/Forecasting';
import OffenderProfile from'./pages/OffenderProfile/OffenderProfile';
import CaseSummary from'./pages/CaseSummary/CaseSummary';
import Fingerprint from'./pages/Fingerprint/Fingerprint';
import FinancialCrime from'./pages/FinancialCrime/FinancialCrime';
import SociologicalInsights from'./pages/SociologicalInsights/SociologicalInsights';
import AuditLog from'./pages/AuditLog/AuditLog';
import{ROLES,LANG_MAP}from'./services/roles';
import{speakText,startRecognition,matchCommand,HELP_TEXT}from'./services/voiceControl';
import'./styles/global.css';

const PATHS={
  Shield:<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>,
  LayoutDashboard:<><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></>,
  MessageSquare:<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>,
  Map:<><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></>,
  Network:<><circle cx="12" cy="5" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="12" cy="19" r="2"/><path d="M12 7v4M14 12h3M9 12H6M12 15v2"/></>,
  TrendingUp:<><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>,
  UserX:<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="17" x2="22" y1="8" y2="13"/><line x1="22" x2="17" y1="8" y2="13"/></>,
  FileText:<><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></>,
  Fingerprint:<><path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4"/><path d="M5 19.5C5.5 18 6 15 6 12c0-1.7.6-3.3 1.8-4.5"/><path d="M17.5 21.77C17 20.5 16 18.5 16 12c0-1.3-.5-2.5-1.4-3.4"/><path d="M22 13.29c-.15 2.65-1 5.3-2.4 7.71"/><path d="M12 6a6 6 0 0 1 5.29 3.14"/><path d="M8.65 8.38A5.97 5.97 0 0 0 6 12c0 3.48-.22 6.44-.65 8.5"/><path d="M12 10a2 2 0 0 1 2 2c0 3.5-.75 6.94-2 9"/><path d="M12 10a2 2 0 0 0-2 2c0 3.5.75 6.94 2 9"/></>,
  DollarSign:<><line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
  BookOpen:<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></>,
  ClipboardList:<><rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><line x1="12" x2="16" y1="11" y2="11"/><line x1="12" x2="16" y1="15" y2="15"/><line x1="8" x2="8.01" y1="11" y2="11"/><line x1="8" x2="8.01" y1="15" y2="15"/></>,
  Menu:<><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></>,
  Lock:<><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
  AlertTriangle:<><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></>,
  Activity:<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>,
  Users:<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
  Send:<><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></>,
  Mic:<><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></>,
  MicOff:<><line x1="2" x2="22" y1="2" y2="22"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 9.64 6.61"/><path d="M12 19v3"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/></>,
  RefreshCw:<><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></>,
  Search:<><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></>,
  Download:<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></>,
  Filter:<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>,
  MapPin:<><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></>,
  Target:<><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></>,
  Zap:<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>,
  Volume2:<><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></>,
  VolumeX:<><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" x2="17" y1="9" y2="15"/><line x1="17" x2="23" y1="9" y2="15"/></>,
  LogOut:<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></>,
  Globe:<><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></>,
  Check:<polyline points="20 6 9 17 4 12"/>,
  Info:<><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></>,
  Eye:<><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>,
  Scan:<><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" x2="17" y1="12" y2="12"/></>,
  User:<><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
  Database:<><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></>,
  Upload:<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></>,
  Camera:<><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></>,
  BarChart2:<><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></>,
  Bell:<><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>,
};

export function Icon({name,size=16,style={},className=''}){
  return<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={style} className={className}>{PATHS[name]||<circle cx="12" cy="12" r="10"/>}</svg>;
}

const ALL_NAV=[
  {section:'Intelligence',items:[{id:'dashboard',label:'Command Center',icon:'LayoutDashboard'},{id:'chat',label:'Crime Intelligence AI',icon:'MessageSquare'},{id:'heatmap',label:'Threat Heatmap',icon:'Map'}]},
  {section:'Analytics',items:[{id:'network',label:'Criminal Network',icon:'Network'},{id:'forecasting',label:'Crime Forecasting',icon:'TrendingUp'},{id:'sociological',label:'Sociological Insights',icon:'BookOpen',isNew:true}]},
  {section:'Investigation',items:[{id:'offender',label:'Offender Profiling',icon:'UserX'},{id:'fingerprint',label:'Fingerprint Search',icon:'Fingerprint'},{id:'cases',label:'Case Search',icon:'FileText'},{id:'financial',label:'Financial Crime',icon:'DollarSign',isNew:true}]},
  {section:'Governance',items:[{id:'audit',label:'Audit Log',icon:'ClipboardList'}]},
];

const ROLE_ACCESS={
  SCRBAnalyst:{dashboard:true,chat:true,heatmap:true,network:true,forecasting:true,sociological:true,offender:true,fingerprint:true,cases:true,financial:true,audit:true},
  FieldOfficer:{dashboard:true,chat:true,heatmap:true,network:false,forecasting:false,sociological:false,offender:true,fingerprint:true,cases:true,financial:false,audit:false},
  DistrictIO:{dashboard:true,chat:true,heatmap:true,network:true,forecasting:true,sociological:true,offender:true,fingerprint:true,cases:true,financial:true,audit:false},
  Policymaker:{dashboard:true,chat:true,heatmap:true,network:false,forecasting:true,sociological:true,offender:false,fingerprint:false,cases:false,financial:true,audit:true},
  Investigator:{dashboard:true,chat:true,heatmap:true,network:true,forecasting:false,sociological:false,offender:true,fingerprint:true,cases:true,financial:true,audit:false},
};

const PAGE_LABELS={dashboard:'Command Center',chat:'Crime Intelligence',heatmap:'Threat Heatmap',network:'Criminal Network',forecasting:'Crime Forecasting',sociological:'Sociological Insights',offender:'Offender Profiling',fingerprint:'Fingerprint Search',cases:'Case Search',financial:'Financial Crime',audit:'Audit Log'};

function AccessDenied({pageName,roleLabel}){
  return<div style={{display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',height:'60vh',gap:16,textAlign:'center'}}><div style={{width:64,height:64,borderRadius:'50%',background:'#FFF5F5',display:'flex',alignItems:'center',justifyContent:'center',border:'2px solid #FEB2B2'}}><Icon name="Lock" size={28} style={{color:'#C53030'}}/></div><div style={{fontSize:20,fontWeight:700}}>Access Restricted</div><div style={{fontSize:14,color:'#718096',maxWidth:360}}>The <strong>{pageName}</strong> module is not available for <strong>{roleLabel}</strong>.</div><div style={{padding:'12px 20px',borderRadius:10,background:'#FFFBEB',border:'1px solid #F6E05E',fontSize:13,color:'#B7791F'}}>Contact your system administrator to request elevated access.</div></div>;
}

export default function App(){
  const[showWelcome,setShowWelcome]=useState(true);
  const[page,setPage]=useState('chat');
  const[roleKey,setRoleKey]=useState('SCRBAnalyst');
  const[lang,setLang]=useState('en');
  const[collapsed,setCollapsed]=useState(false);
  const[ttsEnabled,setTtsEnabled]=useState(true);
  const[time,setTime]=useState(new Date());
  const[globalVoice,setGlobalVoice]=useState(false);
  const[voiceStatus,setVoiceStatus]=useState('');
  const[cmdBanner,setCmdBanner]=useState('');
  const roleData=ROLES[roleKey];
  const access=ROLE_ACCESS[roleKey]||ROLE_ACCESS.SCRBAnalyst;
  const globalRecRef=useRef(null);
  const ttsRef=useRef(ttsEnabled);
  useEffect(()=>{ttsRef.current=ttsEnabled;},[ttsEnabled]);
  useEffect(()=>{const t=setInterval(()=>setTime(new Date()),1000);return()=>clearInterval(t);},[]);

  const handleGlobalCmd=useCallback((tr,isFinal)=>{
    setVoiceStatus(tr);
    if(!isFinal)return;
    const cmd=matchCommand(tr,lang);
    if(cmd.type==='navigate'){
      const fb=`Opening ${PAGE_LABELS[cmd.value]||cmd.value}`;
      setCmdBanner(fb);if(ttsRef.current)speakText(fb,lang,{rate:1.15});
      setTimeout(()=>{setPage(cmd.value);setCmdBanner('');setVoiceStatus('');},700);
    }else if(cmd.type==='action'){
      if(cmd.value.startsWith('lang_')){const l=cmd.value.split('_')[1];setLang(l);const m={en:'English',kn:'Kannada',hi:'Hindi'};setCmdBanner(`Language: ${m[l]}`);if(ttsRef.current)speakText(`Language changed to ${m[l]}`,l,{rate:1.15});setTimeout(()=>setCmdBanner(''),2000);}
      else if(cmd.value==='tts_off'){setTtsEnabled(false);window.speechSynthesis.cancel();setCmdBanner('Voice muted');setTimeout(()=>setCmdBanner(''),1500);}
      else if(cmd.value==='tts_on'){setTtsEnabled(true);setCmdBanner('Voice enabled');setTimeout(()=>setCmdBanner(''),1500);}
      else if(cmd.value==='help'){if(ttsRef.current)speakText(HELP_TEXT[lang]||HELP_TEXT.en,lang,{rate:1.1});setCmdBanner('Showing help');setTimeout(()=>setCmdBanner(''),3000);}
    }else{setPage('chat');}
    setVoiceStatus('');setGlobalVoice(false);
  },[lang]);

  function toggleGlobalVoice(){
    if(globalVoice){globalRecRef.current?.stop?.();setGlobalVoice(false);setVoiceStatus('');}
    else{window.speechSynthesis.cancel();setGlobalVoice(true);setVoiceStatus('Listening...');const rec=startRecognition(lang,handleGlobalCmd,()=>{setGlobalVoice(false);setVoiceStatus('');});globalRecRef.current=rec;}
  }

  function changeLang(l){setLang(l);if(ttsEnabled){const m={en:'Language changed to English',kn:'ಭಾಷೆ ಕನ್ನಡಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗಿದೆ',hi:'भाषा हिंदी में बदल दी गई है'};speakText(m[l]||'',l,{rate:1.15});}}

  function handleWelcomeEnter(pg,rk,ll){setPage(pg);setRoleKey(rk);setLang(ll);setShowWelcome(false);}

  const props={roleKey,roleData,lang,setLang:changeLang,ttsEnabled,Icon,onNavigate:setPage,onLangChange:changeLang};

  function renderPage(){
    if(!access[page])return<AccessDenied pageName={PAGE_LABELS[page]} roleLabel={roleData.label}/>;
    switch(page){
      case'dashboard':return<Dashboard {...props}/>;
      case'chat':return<Chat {...props}/>;
      case'heatmap':return<HeatMap {...props}/>;
      case'network':return<NetworkGraph {...props}/>;
      case'forecasting':return<Forecasting {...props}/>;
      case'sociological':return<SociologicalInsights {...props}/>;
      case'offender':return<OffenderProfile {...props}/>;
      case'fingerprint':return<Fingerprint {...props}/>;
      case'cases':return<CaseSummary {...props}/>;
      case'financial':return<FinancialCrime {...props}/>;
      case'audit':return<AuditLog {...props}/>;
      default:return<Dashboard {...props}/>;
    }
  }

  return(
    <div className="app">
      {showWelcome&&<Welcome onEnter={handleWelcomeEnter}/>}
      <div style={{height:5,background:'linear-gradient(90deg,#FF9933 33%,#fff 33% 66%,#138808 66%)',flexShrink:0}}/>
      <div style={{height:3,background:'linear-gradient(90deg,#8B0000 50%,#C8960C 50%)',flexShrink:0}}/>
      <header className="topbar">
        <div className="topbar-left">
          <button className="menu-toggle" onClick={()=>setCollapsed(c=>!c)}><Icon name="Menu" size={16}/></button>
          <div className="brand">
            <div className="brand-emblem"><Icon name="Shield" size={22}/></div>
            <div className="brand-divider"/>
            <div className="brand-text">
              <div className="brand-name">SAKSHI</div>
              <div className="brand-sub">Karnataka Police Intelligence Platform</div>
            </div>
          </div>
        </div>
        <div className="topbar-right">
          {/* Global voice control mic — always visible */}
          <button className={`topbar-voice-btn${globalVoice?' active':''}`} onClick={toggleGlobalVoice} title="Global voice control — say a page name or ask a question">
            <Icon name={globalVoice?'MicOff':'Mic'} size={14}/>
            <span>{globalVoice?(voiceStatus||'Listening...'):'Voice Control'}</span>
          </button>

          {/* Language switcher */}
          <div className="topbar-lang-switcher">
            <Icon name="Globe" size={11} style={{color:'rgba(255,255,255,0.4)',marginLeft:4}}/>
            {Object.keys(LANG_MAP).map(code=>(
              <button key={code} className={`topbar-lang-btn${lang===code?' active':''}`} onClick={()=>changeLang(code)}>{LANG_MAP[code].label}</button>
            ))}
          </div>

          {/* TTS toggle */}
          <button className="topbar-icon-btn" onClick={()=>{setTtsEnabled(t=>!t);window.speechSynthesis?.cancel();}} title={ttsEnabled?'Voice ON — click to mute':'Voice OFF'}>
            <Icon name={ttsEnabled?'Volume2':'VolumeX'} size={14}/>
          </button>

          {/* Time */}
          <div className="topbar-time">{time.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})} IST</div>

          {/* Role badge */}
          <div style={{display:'flex',alignItems:'center',gap:7,padding:'5px 12px',borderRadius:20,background:`${roleData.color}40`,border:`1px solid ${roleData.color}60`,flexShrink:0}}>
            <div style={{width:22,height:22,borderRadius:5,background:roleData.color,display:'flex',alignItems:'center',justifyContent:'center',fontSize:9,fontWeight:800,color:'white',flexShrink:0}}>{roleData.badge}</div>
            <span style={{fontSize:12,color:'white',fontWeight:600,whiteSpace:'nowrap'}}>{roleData.label}</span>
          </div>

          {/* Change role */}
          <button className="topbar-icon-btn" onClick={()=>setShowWelcome(true)} title="Change role / Re-login">
            <Icon name="LogOut" size={14}/>
          </button>
        </div>
      </header>
      {cmdBanner&&<div style={{background:'rgba(200,150,12,0.95)',color:'#06112B',padding:'8px 24px',fontSize:12.5,fontWeight:700,display:'flex',alignItems:'center',gap:8,flexShrink:0}}><Icon name="Zap" size={14}/>{cmdBanner}</div>}
      <div className="layout">
        <aside className={`sidebar ${collapsed?'collapsed':''}`}>
          {!collapsed&&<div className="sidebar-header"><div className="sidebar-header-title">SCRB Intelligence · 10 Modules</div><div style={{marginTop:8,padding:'7px 10px',borderRadius:7,background:`${roleData.color}14`,border:`1px solid ${roleData.color}28`}}><div style={{fontSize:10,color:roleData.color,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.08em'}}>{roleData.badge} — {roleData.label}</div><div style={{fontSize:9.5,color:'var(--t3)',marginTop:1}}>{roleData.dataScope==='state'?'State-wide access':'District-level access'}</div></div></div>}
          {ALL_NAV.map(section=>(
            <div className="nav-section" key={section.section}>
              <span className="nav-section-label">{section.section}</span>
              {section.items.map(item=>{
                const has=access[item.id];
                return<button key={item.id} className={`nav-item ${page===item.id?'active':''}`} onClick={()=>setPage(item.id)} title={collapsed?item.label:(!has?'Access restricted':'')} style={{opacity:has?1:0.38,cursor:has?'pointer':'not-allowed'}}>
                  <Icon name={has?item.icon:'Lock'} size={15} style={{flexShrink:0,color:page===item.id?'var(--gov-red)':'var(--t3)'}}/>
                  <span className="nav-label" style={{flex:1}}>{item.label}</span>
                  {!collapsed&&(!has?<span style={{fontSize:9,padding:'1px 5px',borderRadius:4,background:'#FFF5F5',color:'#C53030',fontWeight:700}}>LOCKED</span>:item.isNew?<span style={{fontSize:9,padding:'1px 5px',borderRadius:4,background:'#EBF8FF',color:'#2B6CB0',fontWeight:700}}>NEW</span>:null)}
                </button>;
              })}
            </div>
          ))}
          {!collapsed&&<div style={{padding:'10px 12px',borderTop:'1px solid var(--b1)'}}><div style={{fontSize:9.5,fontWeight:700,color:'var(--t4)',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:7}}>Language</div><div style={{display:'flex',gap:5}}>{Object.entries(LANG_MAP).map(([code,l])=><button key={code} onClick={()=>changeLang(code)} style={{flex:1,padding:'6px 4px',borderRadius:6,cursor:'pointer',fontSize:11,fontWeight:700,transition:'all 0.15s',border:`1px solid ${lang===code?'var(--gov-red)':'var(--b2)'}`,background:lang===code?'var(--gov-red-lt,#FDF2F2)':'transparent',color:lang===code?'var(--gov-red)':'var(--t3)'}}>{l.label}</button>)}</div></div>}
          <div className="sidebar-footer"><div className="sys-info"><div><strong>SAKSHI</strong> v1.0 · 10 Modules</div><div>Karnataka State Police · CCTNS</div></div></div>
        </aside>
        <main className="main-content">{renderPage()}</main>
      </div>
      <style>{`@keyframes gvPulse{0%,100%{box-shadow:0 0 0 0 rgba(197,48,48,0.4)}50%{box-shadow:0 0 0 6px rgba(197,48,48,0)}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.7}}`}</style>
    </div>
  );
}
