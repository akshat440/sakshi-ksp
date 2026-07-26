export const ROLES={
  SCRBAnalyst:{label:'SCRB Analyst',dept:'State Crime Records Bureau',color:'#0A2A5E',badge:'SCRB',access:{dashboard:true,chat:true,heatmap:true,network:true,forecasting:true,offender:true,cases:true},restrictions:[],dataScope:'state',description:'Full access to all intelligence modules and state-wide data'},
  FieldOfficer:{label:'Field Officer',dept:'Police Station Level',color:'#276749',badge:'FO',access:{dashboard:true,chat:true,heatmap:true,network:false,forecasting:false,offender:true,cases:true},restrictions:['Cannot access criminal network analysis','Cannot access trend forecasting'],dataScope:'district',description:'Access to local crime data, case search, and offender profiles'},
  DistrictIO:{label:'District Intelligence Officer',dept:'District SP Office',color:'#B7791F',badge:'DIO',access:{dashboard:true,chat:true,heatmap:true,network:true,forecasting:true,offender:true,cases:true},restrictions:[],dataScope:'district',description:'Full analytics access with district-level data focus'},
  Policymaker:{label:'Policymaker / DGP Office',dept:'Director General of Police',color:'#8B0000',badge:'DGP',access:{dashboard:true,chat:true,heatmap:true,network:false,forecasting:true,offender:false,cases:false},restrictions:['Cannot access individual offender profiles','Cannot access individual case records','Cannot access criminal network details'],dataScope:'state',description:'Strategic overview — dashboards, trends, and heatmaps only'},
  Investigator:{label:'Investigating Officer',dept:'CID / Special Branch',color:'#6B46C1',badge:'IO',access:{dashboard:true,chat:true,heatmap:true,network:true,forecasting:false,offender:true,cases:true},restrictions:['Cannot access trend forecasting'],dataScope:'state',description:'Deep case investigation — network analysis and offender profiling'},
};
export const NAV_ITEMS=[
  {id:'dashboard',label:'Command Center',icon:'LayoutDashboard',section:'Intelligence'},
  {id:'chat',label:'Crime Intelligence',icon:'MessageSquare',section:'Intelligence'},
  {id:'heatmap',label:'Threat Heatmap',icon:'Map',section:'Intelligence'},
  {id:'network',label:'Criminal Network',icon:'Network',section:'Analytics'},
  {id:'forecasting',label:'Trend Forecasting',icon:'TrendingUp',section:'Analytics'},
  {id:'offender',label:'Offender Profiling',icon:'UserX',section:'Analytics'},
  {id:'cases',label:'Case Search',icon:'FileText',section:'Analytics'},
];
export const LANG_MAP={
  en:{label:'EN',full:'English',voiceLang:'en-IN'},
  kn:{label:'ಕ',full:'ಕನ್ನಡ',voiceLang:'kn-IN'},
  hi:{label:'हि',full:'हिंदी',voiceLang:'hi-IN'},
};
