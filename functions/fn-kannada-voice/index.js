'use strict';
const catalyst = require('zcatalyst-sdk-node');
const express  = require('express');
const app      = express();
app.use(express.json());

app.get('/health', (req, res) => res.json({ status:'ok', fn:'fn-kannada-voice', version:'3.0' }));

const HEAD_MAP = {
  1:'Crimes Against Body', 2:'Crimes Against Property', 3:'Crimes Against Women',
  4:'Crimes Against Children', 5:'Cyber Crimes', 6:'Narcotics & Drugs',
  7:'Arms & Explosives', 8:'SC/ST Atrocities', 9:'Gambling & Betting',
  10:'Excise Violations', 11:'Economic Offences', 12:'Public Order',
};

const KN_MAP = {
  'ಕೊಲೆ':'murder','ಕಳ್ಳತನ':'theft','ದರೋಡೆ':'robbery','ಅತ್ಯಾಚಾರ':'rape',
  'ಮಾದಕ':'narcotics drugs','ಸೈಬರ್':'cyber crime','ಹೊಡೆದಾಟ':'assault',
  'ವಂಚನೆ':'fraud cheating','ಅಪಹರಣ':'kidnapping','ಆರೋಪಿ':'accused',
  'ಬೆಂಗಳೂರು':'Bengaluru','ಮೈಸೂರು':'Mysuru','ಹುಬ್ಬಳ್ಳಿ':'Hubballi',
  'ಒಟ್ಟು':'total count','ಎಷ್ಟು':'how many','ತೋರಿಸು':'show me',
  'ಈ ವರ್ಷ':'this year 2026','ಕ್ರೈಂ':'crime','ಎಫ್ಐಆರ್':'FIR',
  'ಕ್ರಿಪ್ಟೋ':'crypto','ಹೂಡಿಕೆ ವಂಚನೆ':'investment fraud',
  'ಮಕ್ಕಳ':'child pocso','ಅಬಕಾರಿ':'excise liquor','ಜೂಜು':'gambling',
  'ಶಸ್ತ್ರಾಸ್ತ್ರ':'arms weapons','ಪರಿಶಿಷ್ಟ':'sc st atrocity',
  'ಆರ್ಥಿಕ':'economic offence','ಯಾರು':'who','ಎಲ್ಲಿ':'where',
  'ಕಳೆದ ವರ್ಷ':'last year','ಈ ತಿಂಗಳು':'this month','ಇತ್ತೀಚಿನ':'recent latest',
};
const HI_MAP = {
  'हत्या':'murder','चोरी':'theft','डकैती':'robbery','बलात्कार':'rape',
  'साइबर':'cyber crime','मादक':'narcotics drugs','धोखाधड़ी':'fraud cheating',
  'अपहरण':'kidnapping','आरोपी':'accused','पीड़ित':'victim',
  'बेंगलुरु':'Bengaluru','मैसूर':'Mysuru',
  'कितने':'how many','दिखाओ':'show me','कुल':'total count',
  'इस साल':'this year 2026','पिछले साल':'last year 2025',
  'अपराध':'crime','एफआईआर':'FIR','निवेश धोखाधड़ी':'investment fraud',
  'बच्चे':'child pocso','शराब':'excise liquor','जुआ':'gambling',
  'हथियार':'arms weapons','दलित':'sc st atrocity','भ्रष्टाचार':'corruption',
  'जघन्य':'heinous','तुलना':'compare versus','प्रवृत्ति':'trend pattern',
  'सारांश':'summary overview','हाल':'recent latest',
};

function preprocess(text, lang) {
  let t = text;
  const map = lang==='kn'?KN_MAP:lang==='hi'?HI_MAP:{};
  Object.entries(map).forEach(([k,v]) => { t = t.replace(new RegExp(k,'g'), v); });
  return t;
}
function detectLang(text) {
  const kn = (text.match(/[\u0C80-\u0CFF]/g)||[]).length;
  const hi = (text.match(/[\u0900-\u097F]/g)||[]).length;
  if (kn > text.length*0.08) return 'kn';
  if (hi > text.length*0.08) return 'hi';
  return 'en';
}
function detectIntent(q) {
  const ql = q.toLowerCase();
  if (/how many|count|total|number of|kitne|ಎಷ್ಟು|कितने/.test(ql))            return 'COUNT';
  if (/compare|versus|vs\b|difference|both|all crime|across|between/.test(ql))  return 'COMPARE';
  if (/trend|pattern|increas|decreas|growing|rising|spike|over time|year on/.test(ql)) return 'TREND';
  if (/who|accused|suspect|criminal|offender|arrested/.test(ql))                return 'ACCUSED';
  if (/where|district|location|city|area|hotspot|region/.test(ql))             return 'LOCATION';
  if (/when|date|recent|latest|last|2024|2025|2026/.test(ql))                  return 'TEMPORAL';
  if (/why|reason|cause|explain|analysis|insight|deep/.test(ql))               return 'ANALYSIS';
  if (/help|what can|capabilit|feature|how do you/.test(ql))                   return 'HELP';
  if (/summary|overview|report|brief|status|situation/.test(ql))               return 'SUMMARY';
  return 'LIST';
}

// Check how many crime types are explicitly mentioned
function countMentionedCrimeTypes(q) {
  const ql = q.toLowerCase();
  const keywords = [
    ['murder','body','assault','homicide'],
    ['theft','robbery','burglary','property'],
    ['rape','women','domestic','molestation'],
    ['pocso','child'],
    ['cyber','fraud','crypto','phishing','investment'],
    ['drug','narcotics','ndps','ganja'],
    ['arms','weapon','gun'],
    ['sc/st','atrocity','dalit'],
    ['gambling','matka','betting'],
    ['excise','liquor','arrack'],
    ['economic','corruption','ponzi'],
    ['riot','public order'],
  ];
  let count = 0;
  for (const group of keywords) {
    if (group.some(k => ql.includes(k))) count++;
  }
  return count;
}

function buildFilters(q) {
  const ql = q.toLowerCase();
  let crimeFilter = '', dateFilter = '', gravFilter = '';

  const crimeMap = [
    [['murder','body','assault','hurt','grievous','homicide'],1],
    [['theft','robbery','property','burglary','dacoity','stolen'],2],
    [['rape','women','domestic','molestation','harassment','dowry'],3],
    [['pocso','child abuse','child sexual','minor sexual'],4],
    [['cyber','fraud','crypto','online','investment fraud','phishing','otp','sextortion','digital crime'],5],
    [['drug','narcotics','ndps','ganja','cocaine','heroin'],6],
    [['arms','weapon','gun','explosive'],7],
    [['sc/st','atrocity','caste','dalit','scheduled caste'],8],
    [['gambling','matka','betting','lottery'],9],
    [['excise','liquor','arrack','bootleg'],10],
    [['economic','corruption','ponzi','bribery','money laundering'],11],
    [['riot','public order','unlawful assembly','mob'],12],
  ];
  for (const [keywords,id] of crimeMap) {
    if (keywords.some(k => ql.includes(k))) { crimeFilter=`AND CaseMaster.CrimeMajorHeadID = ${id}`; break; }
  }

  if      (ql.match(/\b2026\b/))       dateFilter="AND CaseMaster.CrimeRegisteredDate >= '2026-01-01'";
  else if (ql.match(/\b2025\b/))       dateFilter="AND CaseMaster.CrimeRegisteredDate >= '2025-01-01' AND CaseMaster.CrimeRegisteredDate <= '2025-12-31'";
  else if (ql.match(/\b2024\b/))       dateFilter="AND CaseMaster.CrimeRegisteredDate >= '2024-01-01' AND CaseMaster.CrimeRegisteredDate <= '2024-12-31'";
  else if (ql.match(/\b2023\b/))       dateFilter="AND CaseMaster.CrimeRegisteredDate >= '2023-01-01' AND CaseMaster.CrimeRegisteredDate <= '2023-12-31'";
  else if (/this year/.test(ql))       dateFilter="AND CaseMaster.CrimeRegisteredDate >= '2026-01-01'";
  else if (/last year/.test(ql))       dateFilter="AND CaseMaster.CrimeRegisteredDate >= '2025-01-01' AND CaseMaster.CrimeRegisteredDate <= '2025-12-31'";
  else if (/last month/.test(ql))      dateFilter="AND CaseMaster.CrimeRegisteredDate >= '2026-05-01'";
  else if (/recent|latest/.test(ql))   dateFilter="AND CaseMaster.CrimeRegisteredDate >= '2025-01-01'";

  if (/heinous|serious|grave|brutal/.test(ql)) gravFilter='AND CaseMaster.GravityOffenceID = 1';

  return { crimeFilter, dateFilter, gravFilter };
}

// ── CORE: Get real count per crime head ───────────────────
async function getAllCrimeCounts(zcql, dateFilter, gravFilter) {
  const promises = Object.entries(HEAD_MAP).map(async ([headID, headName]) => {
    try {
      const rows = await zcql.executeZCQLQuery(
        `SELECT CaseMaster.ROWID FROM CaseMaster
         WHERE CaseMaster.CrimeMajorHeadID = ${headID}
         AND CaseMaster.CrimeRegisteredDate >= '2022-01-01'
         ${dateFilter} ${gravFilter}
         LIMIT 200`
      );
      const count = (rows||[]).length;
      return { headID:parseInt(headID), name:headName, count, hitLimit:count===200 };
    } catch(e) {
      return { headID:parseInt(headID), name:headName, count:0, hitLimit:false };
    }
  });
  const results = await Promise.all(promises);
  const grandTotal = results.reduce((a,r)=>a+r.count, 0);
  const anyHitLimit = results.some(r=>r.hitLimit);
  const byType = {};
  results.forEach(r => { if (r.count > 0) byType[r.name] = { count:r.count, hitLimit:r.hitLimit }; });
  return { byType, grandTotal, anyHitLimit, results };
}

// ── Fetch sample records ──────────────────────────────────
async function fetchSamples(zcql, crimeFilter, dateFilter, gravFilter) {
  try {
    const rows = await zcql.executeZCQLQuery(
      `SELECT CaseMaster.ROWID, CaseMaster.CrimeNo, CaseMaster.CrimeRegisteredDate,
              CaseMaster.CrimeMajorHeadID, CaseMaster.GravityOffenceID,
              CaseMaster.CaseStatusID, CaseMaster.BriefFacts
       FROM CaseMaster
       WHERE CaseMaster.CrimeRegisteredDate >= '2022-01-01'
       ${crimeFilter} ${dateFilter} ${gravFilter}
       LIMIT 200`
    );
    return (rows||[]).map(r => ({
      crimeNo:   r.CaseMaster?.CrimeNo||'N/A',
      date:      (r.CaseMaster?.CrimeRegisteredDate||'').split(' ')[0],
      crimeType: HEAD_MAP[parseInt(r.CaseMaster?.CrimeMajorHeadID)]||'Unknown',
      gravity:   parseInt(r.CaseMaster?.GravityOffenceID)===1?'Heinous':parseInt(r.CaseMaster?.GravityOffenceID)===2?'Non-Heinous':'Minor',
      status:    parseInt(r.CaseMaster?.CaseStatusID)===2?'Chargesheeted':parseInt(r.CaseMaster?.CaseStatusID)===1?'Under Investigation':'Other',
      briefFacts:(r.CaseMaster?.BriefFacts||'').substring(0,140),
    }));
  } catch(e) {
    console.error('fetchSamples:', e.message);
    return [];
  }
}

// ── Main data fetch ───────────────────────────────────────
async function fetchData(zcql, query, intent) {
  const { crimeFilter, dateFilter, gravFilter } = buildFilters(query);
  const mentionedTypes = countMentionedCrimeTypes(query);

  // Use ALL-categories query when:
  // - No specific crime filter matched, OR
  // - Multiple crime types mentioned (compare), OR
  // - Intent is SUMMARY/TREND/COMPARE
  const useAllCategories = !crimeFilter || mentionedTypes > 1 ||
    ['SUMMARY','TREND','COMPARE','COUNT'].includes(intent);

  let grandTotal = 0, anyHitLimit = false;
  let byTypeReal = {};  // real counts from parallel queries
  let samples = [];

  if (useAllCategories) {
    const { byType, grandTotal:gt, anyHitLimit:ahl } = await getAllCrimeCounts(zcql, dateFilter, gravFilter);
    grandTotal  = gt;
    anyHitLimit = ahl;
    byTypeReal  = byType;
    // Also fetch samples (unfiltered or with specific filter if one type)
    samples = await fetchSamples(zcql, crimeFilter, dateFilter, gravFilter);
  } else {
    // Single specific crime type
    samples = await fetchSamples(zcql, crimeFilter, dateFilter, gravFilter);
    grandTotal  = samples.length;
    anyHitLimit = samples.length === 200;
    samples.forEach(r => {
      byTypeReal[r.crimeType] = { count:(byTypeReal[r.crimeType]?.count||0)+1, hitLimit:false };
    });
  }

  const displayTotal = anyHitLimit ? `${grandTotal}+` : String(grandTotal);

  // Analytics from samples
  const byGravity={}, byStatus={}, byMonth={};
  samples.forEach(r => {
    byGravity[r.gravity] = (byGravity[r.gravity]||0)+1;
    byStatus[r.status]   = (byStatus[r.status]||0)+1;
    const m = r.date?.substring(0,7)||'?';
    byMonth[m]           = (byMonth[m]||0)+1;
  });

  // Convert byTypeReal to simple counts for response generation
  const byType = {};
  Object.entries(byTypeReal).forEach(([k,v]) => { byType[k] = typeof v==='object'?v.count:v; });

  const topType        = Object.entries(byType).sort((a,b)=>b[1]-a[1])[0]?.[0]||'Unknown';
  const heinous        = byGravity['Heinous']||0;
  const chargesheeted  = byStatus['Chargesheeted']||0;
  const csRate         = samples.length>0?((chargesheeted/samples.length)*100).toFixed(1):'0';
  const monthEntries   = Object.entries(byMonth).sort((a,b)=>a[0].localeCompare(b[0])).slice(-6);
  const trending       = monthEntries.length>1
    ? (monthEntries[monthEntries.length-1][1] > monthEntries[0][1] ? 'increasing' : 'decreasing')
    : 'stable';

  return {
    total:grandTotal, displayTotal, anyHitLimit,
    samples:samples.slice(0,10),
    analytics:{ byType, byGravity, byStatus, byMonth, topType, heinous, chargesheeted, csRate, trending, monthEntries },
  };
}

// ── Response generator ────────────────────────────────────
function generateResponse(query, data, intent, lang, history) {
  const { total, displayTotal, anyHitLimit, samples, analytics } = data;
  const { byType, topType, heinous, csRate, trending, monthEntries } = analytics;

  if (total === 0) {
    return { text:{
      en:'I searched the Karnataka Police FIR database but found **no matching records**. Try specifying a crime type like "cyber crime" or "murder", or a year like 2024 or 2025.',
      kn:'ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಯಾವುದೇ ಪ್ರಕರಣಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಅಪರಾಧ ವರ್ಗ ಅಥವಾ ವರ್ಷ ನಿರ್ದಿಷ್ಟಪಡಿಸಿ.',
      hi:'डेटाबेस में कोई रिकॉर्ड नहीं मिला। अपराध प्रकार या वर्ष निर्दिष्ट करें।',
    }[lang]||'', insights:[], samples:[] };
  }

  const limitNote = anyHitLimit ? {
    en:' *(minimum — database contains more)*',
    kn:' *(ಕನಿಷ್ಠ — ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಇನ್ನೂ ಹೆಚ್ಚಿರಬಹುದು)*',
    hi:' *(न्यूनतम — डेटाबेस में और हो सकते हैं)*',
  }[lang]||'' : '';

  let text = '';
  const insights = [];
  const sorted = Object.entries(byType).sort((a,b)=>b[1]-a[1]);
  const grandTotalNum = sorted.reduce((a,[,c])=>a+c, 0) || total;

  switch(intent) {
    case 'COUNT': {
      const breakdown = sorted.slice(0,8).map(([t,c]) => {
        const pct = grandTotalNum>0?((c/grandTotalNum)*100).toFixed(1):'0';
        return `• **${t}**: ${c.toLocaleString()} (${pct}%)`;
      }).join('\n');
      text = {
        en:`The Karnataka Police FIR database contains **${displayTotal} cases**${limitNote}.\n\n**By crime type:**\n${breakdown}\n\n**Chargesheet rate:** ${csRate}% · **Heinous:** ${heinous} cases`,
        kn:`ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ **${displayTotal} ಪ್ರಕರಣಗಳು**${limitNote}.\n\n**ವರ್ಗವಾರು:**\n${sorted.slice(0,6).map(([t,c])=>`• **${t}**: ${c}`).join('\n')}`,
        hi:`कर्नाटक पुलिस डेटाबेस में **${displayTotal} मामले**${limitNote}.\n\n**प्रकारवार:**\n${sorted.slice(0,6).map(([t,c])=>`• **${t}**: ${c.toLocaleString()}`).join('\n')}\n\n**चार्जशीट दर:** ${csRate}%`,
      }[lang]||'';
      if (heinous>0) insights.push({type:'warning',text:`${heinous} heinous crimes identified — priority enforcement recommended.`});
      if (parseFloat(csRate)>70) insights.push({type:'success',text:`Chargesheet rate ${csRate}% is above national average — effective investigation.`});
      if (parseFloat(csRate)<40) insights.push({type:'alert',text:`Chargesheet rate ${csRate}% is below threshold — investigative support needed.`});
      break;
    }

    case 'COMPARE': {
      // Show ALL categories with real counts and visual bars
      const maxCount = sorted[0]?.[1]||1;
      const comparison = sorted.map(([t,c],i) => {
        const pct  = grandTotalNum>0?((c/grandTotalNum)*100).toFixed(1):'0';
        const bars = Math.round((c/maxCount)*12);
        const bar  = '█'.repeat(bars)+'░'.repeat(12-bars);
        return `${i+1}. **${t}**\n   ${c.toLocaleString()} cases (${pct}%) \`${bar}\``;
      }).join('\n\n');
      text = {
        en:`**Crime Comparison — ${displayTotal} total cases**${limitNote}\n\n${comparison}\n\n🏆 **Highest:** ${sorted[0]?.[0]} (${sorted[0]?.[1]?.toLocaleString()})\n📉 **Lowest:** ${sorted[sorted.length-1]?.[0]} (${sorted[sorted.length-1]?.[1]?.toLocaleString()})`,
        kn:`**ಅಪರಾಧ ಹೋಲಿಕೆ — ${displayTotal} ಒಟ್ಟು**${limitNote}\n\n${sorted.slice(0,6).map(([t,c],i)=>`${i+1}. **${t}**: ${c} (${grandTotalNum>0?((c/grandTotalNum)*100).toFixed(1):0}%)`).join('\n\n')}`,
        hi:`**अपराध तुलना — ${displayTotal} कुल**${limitNote}\n\n${sorted.slice(0,6).map(([t,c],i)=>`${i+1}. **${t}**: ${c.toLocaleString()} (${grandTotalNum>0?((c/grandTotalNum)*100).toFixed(1):0}%)`).join('\n\n')}\n\n🏆 **सर्वाधिक:** ${sorted[0]?.[0]}`,
      }[lang]||'';
      insights.push({type:'info',text:`Analysis covers all ${sorted.length} crime categories from the Karnataka Police database.`});
      if (sorted[0]?.[1] > sorted[1]?.[1]*2) insights.push({type:'warning',text:`${sorted[0]?.[0]} is disproportionately high — targeted intervention recommended.`});
      break;
    }

    case 'TREND': {
      const monthStr = monthEntries.map(([m,c])=>`${m}: ${c}`).join(' → ');
      const icon = trending==='increasing'?'📈':trending==='stable'?'⚖️':'📉';
      text = {
        en:`**Crime Trend Analysis**${limitNote}\n\n${icon} Overall trend: **${trending}**\n\n**Monthly pattern:** ${monthStr||'Insufficient data for trend'}\n\n**Crime distribution:**\n${sorted.slice(0,5).map(([t,c])=>`• ${t}: ${c.toLocaleString()}`).join('\n')}\n\n**Chargesheet rate:** ${csRate}%\n\n_Criminological insight: ${trending==='increasing'?'Rising crime often indicates urbanization pressure and reduced guardianship (Cohen & Felson RAT).':'Stable or declining crime may reflect effective policing and community programs.'}_`,
        kn:`**ಅಪರಾಧ ಪ್ರವೃತ್ತಿ ವಿಶ್ಲೇಷಣೆ**${limitNote}\n\n${icon} ಪ್ರವೃತ್ತಿ: **${trending==='increasing'?'ಏರಿಕೆ':trending==='stable'?'ಸ್ಥಿರ':'ಇಳಿಕೆ'}**\n\n**ಮಾಸಿಕ:** ${monthStr||'ಅಸಮರ್ಪಕ ದತ್ತಾಂಶ'}\n\n**ಚಾರ್ಜ್‌ಶೀಟ್:** ${csRate}%`,
        hi:`**अपराध प्रवृत्ति विश्लेषण**${limitNote}\n\n${icon} प्रवृत्ति: **${trending==='increasing'?'बढ़ती':trending==='stable'?'स्थिर':'घटती'}**\n\n**मासिक:** ${monthStr||'अपर्याप्त डेटा'}\n\n**चार्जशीट:** ${csRate}%`,
      }[lang]||'';
      if (trending==='increasing') insights.push({type:'alert',text:'Rising trend detected — recommend enhanced patrolling and community engagement.'});
      break;
    }

    case 'ANALYSIS': {
      text = {
        en:`**Deep Crime Intelligence Analysis**\n\n📊 **Total:** ${displayTotal}${limitNote}\n🏆 **Primary crime:** ${topType} (${(byType[topType]||0).toLocaleString()} cases)\n⚠️ **Heinous:** ${heinous} (${samples.length>0?((heinous/samples.length)*100).toFixed(1):0}%)\n✅ **Chargesheet rate:** ${csRate}%\n📈 **Trend:** ${trending}\n\n**Criminological Framework:**\n• *Routine Activity Theory* — Crime concentrates where motivated offenders meet unguarded targets\n• *Deterrence* — Chargesheet rate ${csRate}% ${parseFloat(csRate)>70?'indicates strong deterrence':'suggests deterrence gap'}\n• *Hotspot Policing* — ${sorted[0]?.[0]} concentration warrants targeted deployment\n\n**Recommended actions:** ${trending==='increasing'?'Increase preventive patrolling, launch community awareness programs, and strengthen FIR investigation quality.':'Maintain enforcement levels, analyse chargesheet quality, expand crime prevention programs.'}`,
        kn:`**ಆಳ ವಿಶ್ಲೇಷಣೆ**\n\n📊 **ಒಟ್ಟು:** ${displayTotal}${limitNote}\n🏆 **ಪ್ರಮುಖ:** ${topType}\n⚠️ **ಘೋರ:** ${heinous}\n✅ **ಚಾರ್ಜ್‌ಶೀಟ್:** ${csRate}%\n\nರೂಟೀನ್ ಆಕ್ಟಿವಿಟಿ ಥಿಯರಿ: ಅಪರಾಧ ಪ್ರೇರಿತ ಅಪರಾಧಿಗಳು, ಸೂಕ್ತ ಗುರಿಗಳು ಮತ್ತು ಅಸಮರ್ಪಕ ಕಾವಲು ಒಟ್ಟಾಗುವ ಸ್ಥಳದಲ್ಲಿ ಅಪರಾಧ ಸಂಭವಿಸುತ್ತದೆ.`,
        hi:`**गहन विश्लेषण**\n\n📊 **कुल:** ${displayTotal}${limitNote}\n🏆 **प्रमुख:** ${topType}\n⚠️ **जघन्य:** ${heinous}\n✅ **चार्जशीट:** ${csRate}%\n📈 **प्रवृत्ति:** ${trending}\n\nरूटीन एक्टिविटी थ्योरी: अपराध प्रेरित अपराधियों, उपयुक्त लक्ष्यों और अनुपस्थित निगरानी के संगम पर होता है।`,
      }[lang]||'';
      insights.push({type:'info',text:'Analysis based on Routine Activity Theory (Cohen & Felson) and NCRB criminological frameworks.'});
      if (heinous > samples.length*0.3) insights.push({type:'alert',text:`High heinous crime proportion (${((heinous/samples.length)*100).toFixed(0)}%) — immediate resource allocation recommended.`});
      break;
    }

    case 'SUMMARY': {
      const icon = trending==='increasing'?'📈':trending==='stable'?'⚖️':'📉';
      text = {
        en:`**Karnataka Police Crime Intelligence Summary**\n\n📊 **Total FIR cases:** ${displayTotal}${limitNote}\n🏆 **Most reported:** ${topType} (${(byType[topType]||0).toLocaleString()})\n⚠️ **Heinous crimes:** ${heinous}\n✅ **Chargesheet rate:** ${csRate}%\n${icon} **Crime trend:** ${trending}\n\n**Top 6 categories:**\n${sorted.slice(0,6).map(([t,c],i)=>`${i+1}. ${t}: **${c.toLocaleString()}** cases`).join('\n')}`,
        kn:`**ಕರ್ನಾಟಕ ಅಪರಾಧ ಸಾರಾಂಶ**\n\n📊 **ಒಟ್ಟು:** ${displayTotal}${limitNote}\n🏆 **ಪ್ರಮುಖ:** ${topType} (${byType[topType]||0})\n⚠️ **ಘೋರ:** ${heinous}\n✅ **ಚಾರ್ಜ್‌ಶೀಟ್:** ${csRate}%\n${icon} **ಪ್ರವೃತ್ತಿ:** ${trending}\n\n${sorted.slice(0,5).map(([t,c],i)=>`${i+1}. ${t}: **${c}**`).join('\n')}`,
        hi:`**कर्नाटक अपराध सारांश**\n\n📊 **कुल:** ${displayTotal}${limitNote}\n🏆 **शीर्ष:** ${topType} (${(byType[topType]||0).toLocaleString()})\n⚠️ **जघन्य:** ${heinous}\n✅ **चार्जशीट:** ${csRate}%\n${icon} **प्रवृत्ति:** ${trending}\n\n${sorted.slice(0,5).map(([t,c],i)=>`${i+1}. ${t}: **${c.toLocaleString()}**`).join('\n')}`,
      }[lang]||'';
      break;
    }

    case 'HELP': {
      text = {
        en:`I am **SAKSHI** — Karnataka Police Crime Intelligence System.\n\n🔢 **Count** — "How many cyber crimes in 2025?"\n📈 **Trend** — "Is crime increasing?"\n⚖️ **Compare** — "Compare all crime types" or "cyber vs drug vs murder"\n🔍 **Analysis** — "Why are fraud cases increasing?"\n📋 **Summary** — "Give me a 2025 crime summary"\n📁 **List** — "Show murder cases registered recently"\n\n🌍 **Languages:** English · ಕನ್ನಡ · हिंदी\n🎤 **Voice:** Click the microphone to speak\n\n_I query real Karnataka Police FIR records — not static data._`,
        kn:`ನಾನು **SAKSHI** — ಕರ್ನಾಟಕ ಪೊಲೀಸ್ ಬುದ್ಧಿಮತ್ತೆ ವ್ಯವಸ್ಥೆ.\n\n🔢 ಎಣಿಕೆ · 📈 ಪ್ರವೃತ್ತಿ · ⚖️ ಹೋಲಿಕೆ · 📋 ಸಾರಾಂಶ · 📁 ಪಟ್ಟಿ\n\n🎤 ಮೈಕ್ ಬಳಸಿ ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ`,
        hi:`मैं **SAKSHI** हूँ — कर्नाटक पुलिस बुद्धिमत्ता प्रणाली।\n\n🔢 गिनती · 📈 प्रवृत्ति · ⚖️ तुलना · 📋 सारांश · 📁 सूची\n\n🎤 माइक से हिंदी में बोलें`,
      }[lang]||'';
      break;
    }

    default: { // LIST
      const list = samples.slice(0,5).map((s,i) =>
        `${i+1}. **${s.crimeNo}** — ${s.crimeType}\n   📅 ${s.date} | ⚖️ ${s.gravity} | 📋 ${s.status}\n   _"${s.briefFacts.substring(0,100)}..."_`
      ).join('\n\n');
      text = {
        en:`Found **${displayTotal} cases**${limitNote}.\n\n${list}${parseInt(displayTotal)>5?`\n\n_...and more cases in the database. Narrow with a crime type or date range._`:''}`,
        kn:`**${displayTotal} ಪ್ರಕರಣಗಳು**${limitNote}.\n\n${samples.slice(0,4).map((s,i)=>`${i+1}. **${s.crimeNo}** — ${s.crimeType} | ${s.date} | ${s.gravity}`).join('\n\n')}`,
        hi:`**${displayTotal} मामले**${limitNote}.\n\n${samples.slice(0,4).map((s,i)=>`${i+1}. **${s.crimeNo}** — ${s.crimeType} | ${s.date} | ${s.gravity}`).join('\n\n')}`,
      }[lang]||'';
      if (heinous>3) insights.push({type:'warning',text:`${heinous} heinous cases in results — flag for priority investigation.`});
      break;
    }
  }

  // Smart follow-up
  const fu = {
    COUNT:   {en:'Want a year-wise breakdown or compare across crime types?',kn:'ವರ್ಷವಾರು ಅಥವಾ ಹೋಲಿಕೆ ಬೇಕೇ?',hi:'वर्षवार या तुलना चाहिए?'},
    COMPARE: {en:'Want to drill into a specific year (2024 vs 2025) or district?',kn:'ನಿರ್ದಿಷ್ಟ ವರ್ಷ ಅಥವಾ ಜಿಲ್ಲೆ ವಿಶ್ಲೇಷಣೆ?',hi:'विशेष वर्ष या जिले का विश्लेषण?'},
    TREND:   {en:'Should I compare 2024 vs 2025 or identify fastest-growing crime?',kn:'2024 vs 2025 ಹೋಲಿಕೆ ಅಥವಾ ವೇಗವಾಗಿ ಬೆಳೆಯುತ್ತಿರುವ ಅಪರಾಧ?',hi:'2024 vs 2025 या सबसे तेज बढ़ता अपराध?'},
    ANALYSIS:{en:'Should I identify high-risk patterns or recommend preventive strategies?',kn:'ಅಪಾಯಕಾರಿ ಮಾದರಿಗಳನ್ನು ಗುರುತಿಸಲೇ?',hi:'जोखिम पैटर्न या निवारक रणनीतियाँ?'},
    SUMMARY: {en:'Want the breakdown for a specific year or crime category?',kn:'ನಿರ್ದಿಷ್ಟ ವರ್ಷ ಅಥವಾ ವರ್ಗ?',hi:'विशेष वर्ष या श्रेणी?'},
    LIST:    {en:'Want details on a specific case or filter by year/gravity?',kn:'ನಿರ್ದಿಷ್ಟ ಪ್ರಕರಣ ಅಥವಾ ವರ್ಷ ಫಿಲ್ಟರ್?',hi:'विशेष मामला या वर्ष फ़िल्टर?'},
  }[intent];
  if (fu && total>0 && intent!=='HELP') text += `\n\n💬 _${fu[lang]||fu.en}_`;

  return { text, insights, samples:samples.slice(0,8), total, displayTotal };
}

app.post('/voice', async (req, res) => {
  try {
    const catalystApp = catalyst.initialize(req, { scope:'admin' });
    const zcql = catalystApp.zcql();
    const { textQuery='', conversationHistory=[], language } = req.body;
    if (!textQuery.trim()) return res.status(400).json({ error:'textQuery required' });
    const detectedLang     = language || detectLang(textQuery);
    const processableQuery = preprocess(textQuery, detectedLang);
    const intent           = detectIntent(processableQuery);
    const data             = await fetchData(zcql, processableQuery, intent);
    const result           = generateResponse(processableQuery, data, intent, detectedLang, conversationHistory);
    res.json({
      success:true, transcription:textQuery, processedQuery:processableQuery,
      detectedLanguage:detectedLang, intent,
      crimeDataFetched:{ total:data.total, displayTotal:result.displayTotal, anyHitLimit:data.anyHitLimit, samples:result.samples },
      insights:result.insights,
      response:{ text:result.text, audio:null },
      conversationUpdate:{ role:'assistant', content:result.text },
      timestamp:new Date().toISOString(),
    });
  } catch(err) {
    console.error('fn-voice error:', err);
    res.status(500).json({ error:err.message });
  }
});

module.exports = app;
