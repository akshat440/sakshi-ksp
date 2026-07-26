const CMDS={
  en:{
    nav:{'go to dashboard':'dashboard','open dashboard':'dashboard','show dashboard':'dashboard','go to chat':'chat','open chat':'chat','crime intelligence':'chat','go to heatmap':'heatmap','show heatmap':'heatmap','threat map':'heatmap','criminal network':'network','go to network':'network','trend analysis':'forecasting','go to forecasting':'forecasting','offender profile':'offender','risk profile':'offender','go to cases':'cases','case search':'cases','fingerprint':'fingerprint','afis search':'fingerprint','financial crime':'financial','money trail':'financial','sociological':'sociological','audit log':'audit'},
    act:{'stop speaking':'tts_off','mute':'tts_off','unmute':'tts_on','read aloud':'tts_on','switch to kannada':'lang_kn','switch to hindi':'lang_hi','switch to english':'lang_en','export pdf':'export_pdf','save conversation':'export_pdf','clear chat':'clear_chat','help':'help'},
  },
  kn:{
    nav:{'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್':'dashboard','ಚಾಟ್':'chat','ಅಪರಾಧ ನಕ್ಷೆ':'heatmap','ನೆಟ್‌ವರ್ಕ್':'network','ಮುನ್ಸೂಚನೆ':'forecasting','ಆರೋಪಿ ಪ್ರೊಫೈಲ್':'offender','ಪ್ರಕರಣ ಹುಡುಕಾಟ':'cases','ಬೆರಳಚ್ಚು':'fingerprint'},
    act:{'ಕನ್ನಡ':'lang_kn','ಇಂಗ್ಲಿಷ್':'lang_en','ಹಿಂದಿ':'lang_hi','ತೆರವು':'clear_chat','ಸಹಾಯ':'help'},
  },
  hi:{
    nav:{'डैशबोर्ड':'dashboard','चैट':'chat','नक्शा':'heatmap','नेटवर्क':'network','पूर्वानुमान':'forecasting','अपराधी प्रोफाइल':'offender','मामला खोज':'cases','फिंगरप्रिंट':'fingerprint'},
    act:{'हिंदी':'lang_hi','अंग्रेजी':'lang_en','कन्नड़':'lang_kn','साफ करें':'clear_chat','मदद':'help'},
  },
};

export function matchCommand(transcript,lang){
  const t=transcript.toLowerCase().trim();
  const c=CMDS[lang]||CMDS.en;
  for(const[p,page]of Object.entries(c.nav)){if(t.includes(p))return{type:'navigate',value:page,phrase:p};}
  for(const[p,action]of Object.entries(c.act)){if(t.includes(p))return{type:'action',value:action,phrase:p};}
  return{type:'query',value:transcript};
}

export function speakText(text,lang,opts={}){
  if(!window.speechSynthesis)return Promise.resolve();
  return new Promise(resolve=>{
    window.speechSynthesis.cancel();
    const clean=text.replace(/\*\*/g,'').replace(/\*/g,'').replace(/_/g,'').replace(/`/g,'').replace(/<[^>]+>/g,'').replace(/█+░*/g,'').substring(0,opts.maxLen||420);
    const utt=new SpeechSynthesisUtterance(clean);
    utt.lang=lang==='kn'?'kn-IN':lang==='hi'?'hi-IN':'en-IN';
    utt.rate=opts.rate||1.15;utt.pitch=opts.pitch||1.05;utt.volume=opts.volume||1;
    const voices=window.speechSynthesis.getVoices();
    const pick=voices.find(v=>lang==='kn'?v.lang.startsWith('kn'):lang==='hi'?(v.lang.startsWith('hi')||v.name.toLowerCase().includes('hindi')):(v.lang==='en-IN'||v.name.includes('Rishi')||v.name.includes('Veena')||v.name.toLowerCase().includes('india')))||voices.find(v=>v.lang.startsWith(utt.lang.split('-')[0]))||voices.find(v=>v.lang.startsWith('en'));
    if(pick)utt.voice=pick;
    utt.onstart=()=>opts.onStart?.();
    utt.onend=()=>{opts.onEnd?.();resolve();};
    utt.onerror=()=>{opts.onError?.();resolve();};
    window.speechSynthesis.speak(utt);
  });
}

export function startRecognition(lang,onResult,onEnd,continuous=false){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR)return null;
  const rec=new SR();
  rec.continuous=continuous;rec.interimResults=true;
  rec.lang=lang==='kn'?'kn-IN':lang==='hi'?'hi-IN':'en-IN';
  rec.maxAlternatives=3;
  rec.onresult=e=>{const tr=Array.from(e.results).map(r=>r[0].transcript).join('');const isFinal=e.results[e.results.length-1].isFinal;onResult?.(tr,isFinal);};
  rec.onerror=()=>onEnd?.();rec.onend=()=>onEnd?.();
  rec.start();return rec;
}

export function exportChatToPDF(messages,roleLabel,lang){
  const content=messages.map(m=>{
    const role=m.role==='ai'?'SAKSHI Intelligence':'Officer';
    const text=(m.content||'').replace(/\*\*/g,'').replace(/\*/g,'').replace(/_/g,'');
    const insights=m.insights?.length?`<div class="insights">${m.insights.map(i=>`<div class="insight ${i.type}">${i.text}</div>`).join('')}</div>`:'';
    return`<div class="msg ${m.role}"><div class="role">${role} · ${m.time||''}</div><div class="text">${text.replace(/\n/g,'<br/>')}</div>${insights}</div>`;
  }).join('');
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>SAKSHI Intelligence Session</title><style>body{font-family:Arial,sans-serif;font-size:12px;color:#1a2030;margin:0;padding:0}.header{background:#0A2A5E;color:white;padding:20px 30px}.header h1{margin:0;font-size:20px;letter-spacing:0.08em}.meta{padding:10px 30px;background:#f4f6f8;border-bottom:1px solid #e2e5ea;font-size:11px;color:#718096}.body{padding:20px 30px}.msg{margin-bottom:14px;padding:11px 15px;border-radius:7px}.msg.ai{background:#f8f9fb;border-left:3px solid #0A2A5E}.msg.user{background:#fff;border-left:3px solid #8B0000}.role{font-size:10px;font-weight:700;color:#718096;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:5px}.text{line-height:1.7}.insights{margin-top:7px}.insight{font-size:11px;padding:5px 9px;border-radius:5px;margin-top:4px}.insight.warning{background:#FFFBEB;color:#B7791F}.insight.alert{background:#FFF5F5;color:#C53030}.insight.success{background:#F0FFF4;color:#276749}.insight.info{background:#EBF8FF;color:#2B6CB0}.footer{padding:14px 30px;border-top:1px solid #e2e5ea;font-size:10px;color:#a0aec0;text-align:center}.strip{height:4px;background:linear-gradient(90deg,#FF9933 33%,#fff 33% 66%,#138808 66%)}.ka{height:2px;background:linear-gradient(90deg,#8B0000 50%,#C8960C 50%)}@media print{body{-webkit-print-color-adjust:exact}}</style></head><body><div class="strip"></div><div class="ka"></div><div class="header"><h1>SAKSHI — Crime Intelligence Session</h1><p>Karnataka Police · SCRB · CCTNS Integration</p></div><div class="meta">Role: ${roleLabel} | Language: ${lang==='kn'?'Kannada':lang==='hi'?'Hindi':'English'} | Exported: ${new Date().toLocaleString('en-IN')} | ${messages.length} messages</div><div class="body">${content}</div><div class="footer">CONFIDENTIAL — For Official Use Only — Karnataka State Police © 2026</div></body></html>`;
  const win=window.open('','_blank');win.document.write(html);win.document.close();win.focus();setTimeout(()=>win.print(),500);
}

export const HELP_TEXT={
  en:`Voice Commands:\n• "Go to dashboard/chat/heatmap/network/forecasting"\n• "Offender profile / Case search / Fingerprint"\n• "Financial crime / Audit log"\n• "Switch to Kannada / Hindi / English"\n• "Export PDF" — save conversation\n• "Stop speaking" — mute voice\n• "Help" — show this\n\nOr just ask any crime question!`,
  kn:`ಧ್ವನಿ ಆದೇಶಗಳು:\n• ಪುಟ ತೆರೆಯಲು: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್", "ಚಾಟ್", "ನೆಟ್‌ವರ್ಕ್"\n• ಭಾಷೆ: "ಇಂಗ್ಲಿಷ್", "ಹಿಂದಿ"\n• "ತೆರವು" — ಚಾಟ್ ಅಳಿಸಿ`,
  hi:`वॉइस कमांड:\n• पेज खोलें: "डैशबोर्ड", "चैट", "नेटवर्क"\n• भाषा: "अंग्रेजी", "कन्नड़"\n• "साफ करें" — चैट साफ`,
};
