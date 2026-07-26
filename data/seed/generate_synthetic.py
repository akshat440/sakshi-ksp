"""
SAKSHI KSP PLATFORM — Synthetic FIR Data Generator
Based on REAL Karnataka Police 2025 crime statistics:
  - ka-sll-crimes-2025.csv       (SLL crime categories + counts)
  - ka-district-wise-2025.csv    (IPC/BNS + SLL per district)
  - ka-crimes-women-children-scssts.csv (vulnerable group crimes)

Run: pip install faker && python generate_synthetic.py
"""

import json, random, math
from datetime import datetime, timedelta
from faker import Faker

fake = Faker('en_IN')
random.seed(42)

# ─────────────────────────────────────────────────────────────
# ALL KARNATAKA DISTRICTS (from ka-district-wise-2025.csv)
# Including Commissionerates + all Range districts
# ─────────────────────────────────────────────────────────────
DISTRICTS = [
    # Commissionerates
    {"id":1,  "name":"Bengaluru City",      "range":"Commissionerate","ipc":37181,"sll":19291,"lat":12.9716,"lng":77.5946},
    {"id":2,  "name":"Mysuru City",         "range":"Commissionerate","ipc":2224, "sll":1040, "lat":12.2958,"lng":76.6394},
    {"id":3,  "name":"Hubballi Dharwad City","range":"Commissionerate","ipc":1488,"sll":1160, "lat":15.3647,"lng":75.1240},
    {"id":4,  "name":"Mangaluru City",      "range":"Commissionerate","ipc":2278, "sll":1205, "lat":12.9141,"lng":74.8560},
    {"id":5,  "name":"Belagavi City",       "range":"Commissionerate","ipc":1655, "sll":652,  "lat":15.8497,"lng":74.4977},
    {"id":6,  "name":"Kalaburagi City",     "range":"Commissionerate","ipc":1730, "sll":1010, "lat":17.3297,"lng":76.8200},
    # Central Range
    {"id":7,  "name":"Bengaluru Dist",      "range":"Central",        "ipc":6433, "sll":1187, "lat":13.1000,"lng":77.5800},
    {"id":8,  "name":"Bengaluru South",     "range":"Central",        "ipc":3644, "sll":936,  "lat":12.9200,"lng":77.6200},
    {"id":9,  "name":"Tumakuru",            "range":"Central",        "ipc":5961, "sll":2509, "lat":13.3379,"lng":77.1173},
    {"id":10, "name":"Kolar",               "range":"Central",        "ipc":2245, "sll":505,  "lat":13.1362,"lng":78.1294},
    {"id":11, "name":"Chickballapura",      "range":"Central",        "ipc":2542, "sll":1619, "lat":13.4355,"lng":77.7315},
    {"id":12, "name":"K.G.F",              "range":"Central",        "ipc":782,  "sll":360,  "lat":12.9580,"lng":78.2700},
    # Eastern Range
    {"id":13, "name":"Chitradurga",         "range":"Eastern",        "ipc":4098, "sll":1740, "lat":14.2251,"lng":76.3980},
    {"id":14, "name":"Davanagere",          "range":"Eastern",        "ipc":3385, "sll":1386, "lat":14.4644,"lng":75.9218},
    {"id":15, "name":"Shivamogga",          "range":"Eastern",        "ipc":4840, "sll":2155, "lat":13.9299,"lng":75.5681},
    {"id":16, "name":"Haveri",              "range":"Eastern",        "ipc":2406, "sll":1155, "lat":14.7962,"lng":75.3988},
    # Western Range
    {"id":17, "name":"Dakshina Kannada",    "range":"Western",        "ipc":1816, "sll":417,  "lat":12.8438,"lng":74.9958},
    {"id":18, "name":"Udupi",               "range":"Western",        "ipc":2249, "sll":752,  "lat":13.3409,"lng":74.7421},
    {"id":19, "name":"Chikkamagaluru",      "range":"Western",        "ipc":2722, "sll":1488, "lat":13.3161,"lng":75.7720},
    {"id":20, "name":"Uttara Kannada",      "range":"Western",        "ipc":2334, "sll":1596, "lat":14.7950,"lng":74.6985},
    # Northern Range
    {"id":21, "name":"Belagavi Dist",       "range":"Northern",       "ipc":4535, "sll":2059, "lat":15.8497,"lng":74.4977},
    {"id":22, "name":"Bagalkot",            "range":"Northern",       "ipc":2208, "sll":1362, "lat":16.1826,"lng":75.6961},
    {"id":23, "name":"Vijayapur",           "range":"Northern",       "ipc":3062, "sll":1992, "lat":16.8302,"lng":75.7100},
    {"id":24, "name":"Dharwad",             "range":"Northern",       "ipc":1016, "sll":625,  "lat":15.4589,"lng":75.0078},
    {"id":25, "name":"Gadag",               "range":"Northern",       "ipc":1043, "sll":1225, "lat":15.4316,"lng":75.6355},
    # North Eastern Range
    {"id":26, "name":"Kalaburagi",          "range":"North Eastern",  "ipc":2683, "sll":1025, "lat":17.3297,"lng":76.8200},
    {"id":27, "name":"Bidar",               "range":"North Eastern",  "ipc":3054, "sll":1172, "lat":17.9104,"lng":77.5199},
    {"id":28, "name":"Yadgir",              "range":"North Eastern",  "ipc":1622, "sll":1093, "lat":16.7713,"lng":77.1383},
    # Southern Range
    {"id":29, "name":"Mysuru Dist",         "range":"Southern",       "ipc":4952, "sll":912,  "lat":12.2958,"lng":76.6394},
    {"id":30, "name":"Mandya",              "range":"Southern",       "ipc":4780, "sll":1150, "lat":12.5218,"lng":76.8951},
    {"id":31, "name":"Chamarajanagar",      "range":"Southern",       "ipc":2068, "sll":844,  "lat":11.9261,"lng":76.9436},
    {"id":32, "name":"Hassan",              "range":"Southern",       "ipc":4781, "sll":1366, "lat":13.0033,"lng":76.1004},
    {"id":33, "name":"Kodagu",              "range":"Southern",       "ipc":1724, "sll":600,  "lat":12.4196,"lng":75.7382},
    # Ballari Range
    {"id":34, "name":"Ballari",             "range":"Ballari",        "ipc":1924, "sll":1961, "lat":15.1394,"lng":76.9214},
    {"id":35, "name":"Koppal",              "range":"Ballari",        "ipc":1945, "sll":1255, "lat":15.3511,"lng":76.1541},
    {"id":36, "name":"Raichur",             "range":"Ballari",        "ipc":2813, "sll":1458, "lat":16.2120,"lng":77.3566},
    {"id":37, "name":"Vijayanagara",        "range":"Ballari",        "ipc":1781, "sll":1467, "lat":15.1750,"lng":76.5200},
    # Special
    {"id":38, "name":"Karnataka Railways",  "range":"Special",        "ipc":662,  "sll":138,  "lat":12.9716,"lng":77.5946},
]

# ─────────────────────────────────────────────────────────────
# CRIME CATEGORIES — from real CSV data
# Each entry: head, subhead, act, sections, weight(proportional
# to real 2025 counts), gravity, brief_facts_key
# ─────────────────────────────────────────────────────────────
CRIME_TAXONOMY = [
    # ── CRIMES AGAINST BODY ──
    {"head_id":1,"head":"Crimes Against Body",      "sub_id":1,  "sub":"Murder",              "act":"BNS","sections":["103","104"],"gravity_id":1,"weight":500,  "key":"murder"},
    {"head_id":1,"head":"Crimes Against Body",      "sub_id":2,  "sub":"Attempt to Murder",   "act":"BNS","sections":["109"],    "gravity_id":1,"weight":1000, "key":"attempt_murder"},
    {"head_id":1,"head":"Crimes Against Body",      "sub_id":3,  "sub":"Grievous Hurt",       "act":"BNS","sections":["117","118"],"gravity_id":2,"weight":2000,"key":"hurt"},
    {"head_id":1,"head":"Crimes Against Body",      "sub_id":4,  "sub":"Simple Hurt",         "act":"BNS","sections":["115"],    "gravity_id":3,"weight":3000, "key":"hurt"},
    {"head_id":1,"head":"Crimes Against Body",      "sub_id":5,  "sub":"Kidnapping & Abduction","act":"BNS","sections":["137","138"],"gravity_id":1,"weight":800,"key":"kidnap"},
    # ── CRIMES AGAINST PROPERTY ──
    {"head_id":2,"head":"Crimes Against Property",  "sub_id":6,  "sub":"Robbery",             "act":"BNS","sections":["309"],    "gravity_id":1,"weight":1200, "key":"robbery"},
    {"head_id":2,"head":"Crimes Against Property",  "sub_id":7,  "sub":"Dacoity",             "act":"BNS","sections":["310"],    "gravity_id":1,"weight":200,  "key":"robbery"},
    {"head_id":2,"head":"Crimes Against Property",  "sub_id":8,  "sub":"Burglary",            "act":"BNS","sections":["305"],    "gravity_id":1,"weight":2500, "key":"burglary"},
    {"head_id":2,"head":"Crimes Against Property",  "sub_id":9,  "sub":"Theft",               "act":"BNS","sections":["303"],    "gravity_id":2,"weight":8000, "key":"theft"},
    {"head_id":2,"head":"Crimes Against Property",  "sub_id":10, "sub":"Vehicle Theft",       "act":"BNS","sections":["303"],    "gravity_id":2,"weight":4000, "key":"vehicle_theft"},
    {"head_id":2,"head":"Crimes Against Property",  "sub_id":11, "sub":"Cheating",            "act":"BNS","sections":["316","317"],"gravity_id":2,"weight":5000,"key":"cheating"},
    {"head_id":2,"head":"Crimes Against Property",  "sub_id":12, "sub":"Forgery",             "act":"BNS","sections":["336","338"],"gravity_id":2,"weight":1000,"key":"cheating"},
    # ── CRIMES AGAINST WOMEN (from women CSV: total 16370) ──
    {"head_id":3,"head":"Crimes Against Women",     "sub_id":13, "sub":"Rape",                "act":"BNS","sections":["63","64","66"],"gravity_id":1,"weight":656,"key":"rape"},
    {"head_id":3,"head":"Crimes Against Women",     "sub_id":14, "sub":"Molestation",         "act":"BNS","sections":["74","75","76"],"gravity_id":1,"weight":5840,"key":"molestation"},
    {"head_id":3,"head":"Crimes Against Women",     "sub_id":15, "sub":"Kidnapping of Women", "act":"BNS","sections":["137"],    "gravity_id":1,"weight":124,  "key":"kidnap"},
    {"head_id":3,"head":"Crimes Against Women",     "sub_id":16, "sub":"Eve Teasing",         "act":"BNS","sections":["79"],     "gravity_id":2,"weight":403,  "key":"molestation"},
    {"head_id":3,"head":"Crimes Against Women",     "sub_id":17, "sub":"Dowry Death",         "act":"BNS","sections":["80"],     "gravity_id":1,"weight":116,  "key":"murder"},
    {"head_id":3,"head":"Crimes Against Women",     "sub_id":18, "sub":"Cruelty by Husband",  "act":"BNS","sections":["85","86"],"gravity_id":2,"weight":2830,"key":"domestic_violence"},
    {"head_id":3,"head":"Crimes Against Women",     "sub_id":19, "sub":"Domestic Violence",   "act":"DV", "sections":["3","4","18","19"],"gravity_id":2,"weight":2000,"key":"domestic_violence"},
    {"head_id":3,"head":"Crimes Against Women",     "sub_id":20, "sub":"Immoral Traffic",     "act":"ITP","sections":["5","6","7","8"],"gravity_id":1,"weight":316,"key":"trafficking"},
    # ── CRIMES AGAINST CHILDREN ──
    {"head_id":4,"head":"Crimes Against Children",  "sub_id":21, "sub":"POCSO",               "act":"POCSO","sections":["4","6","7","8","9","10"],"gravity_id":1,"weight":4555,"key":"pocso"},
    {"head_id":4,"head":"Crimes Against Children",  "sub_id":22, "sub":"Kidnapping of Children","act":"BNS","sections":["137","140"],"gravity_id":1,"weight":3886,"key":"kidnap"},
    {"head_id":4,"head":"Crimes Against Children",  "sub_id":23, "sub":"Child Marriage",      "act":"PCMA","sections":["9","10","11"],"gravity_id":2,"weight":197,"key":"child_marriage"},
    {"head_id":4,"head":"Crimes Against Children",  "sub_id":24, "sub":"Child Labour",        "act":"CLPRA","sections":["3","14"],"gravity_id":2,"weight":78,"key":"child_labour"},
    # ── CYBER CRIMES (from CSV: total 14885) ──
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":25, "sub":"Investment Fraud (Trading/Shares)","act":"IT","sections":["66","66C","66D"],"gravity_id":1,"weight":3489,"key":"cyber_investment"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":26, "sub":"Investment Fraud (Part-Time/Task)","act":"IT","sections":["66","66C","66D"],"gravity_id":1,"weight":2666,"key":"cyber_investment"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":27, "sub":"Online Money Transfer Fraud","act":"IT","sections":["66C","66D"],       "gravity_id":1,"weight":1564,"key":"cyber_money"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":28, "sub":"OTP Fraud (KYC/APK)",  "act":"IT","sections":["66C","66D"],            "gravity_id":2,"weight":944, "key":"cyber_otp"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":29, "sub":"Credit Card Fraud",    "act":"IT","sections":["66C","43"],             "gravity_id":1,"weight":780, "key":"cyber_credit_card"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":30, "sub":"Digital Arrest Fraud", "act":"IT","sections":["66C","66D"],            "gravity_id":1,"weight":346, "key":"cyber_digital_arrest"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":31, "sub":"Social Media Fraud",   "act":"IT","sections":["66A","67"],             "gravity_id":2,"weight":566, "key":"cyber_social"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":32, "sub":"Fake Customer Care",   "act":"IT","sections":["66C","66D"],            "gravity_id":2,"weight":325, "key":"cyber_money"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":33, "sub":"Job Fraud",            "act":"IT","sections":["66D"],                  "gravity_id":2,"weight":643, "key":"cyber_job"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":34, "sub":"Crypto/Bitcoin Fraud", "act":"IT","sections":["66","66C","66D"],        "gravity_id":1,"weight":73,  "key":"cyber_crypto"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":35, "sub":"Hacking of Accounts",  "act":"IT","sections":["43","66"],              "gravity_id":1,"weight":228, "key":"cyber_hack"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":36, "sub":"Ransomware/Malware",   "act":"IT","sections":["43","66","66F"],         "gravity_id":1,"weight":10,  "key":"cyber_hack"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":37, "sub":"Deep Fake / Deep Nude","act":"IT","sections":["66E","67","67A"],        "gravity_id":1,"weight":41,  "key":"cyber_deepfake"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":38, "sub":"Sextortion / Revenge Porn","act":"IT","sections":["66E","67","67A"],   "gravity_id":1,"weight":104, "key":"cyber_sextortion"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":39, "sub":"SIM Swapping/Jacking", "act":"IT","sections":["66C"],                  "gravity_id":1,"weight":22,  "key":"cyber_sim"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":40, "sub":"Phishing",             "act":"IT","sections":["66C","66D"],            "gravity_id":2,"weight":50,  "key":"cyber_phishing"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":41, "sub":"Matrimony Fraud",      "act":"IT","sections":["66D"],                  "gravity_id":2,"weight":115, "key":"cyber_matrimony"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":42, "sub":"Data Theft",           "act":"IT","sections":["43","66"],              "gravity_id":2,"weight":67,  "key":"cyber_data"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":43, "sub":"CSAM / Child Pornography","act":"IT","sections":["67B"],              "gravity_id":1,"weight":37,  "key":"cyber_csam"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":44, "sub":"OLX Fraud",            "act":"IT","sections":["66D"],                  "gravity_id":2,"weight":187, "key":"cyber_olx"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":45, "sub":"Loan App Fraud",       "act":"IT","sections":["66C","66D"],            "gravity_id":2,"weight":210, "key":"cyber_loanapp"},
    {"head_id":5,"head":"Cyber Crimes",             "sub_id":46, "sub":"ATM Fraud / Card Skimming","act":"IT","sections":["66C","43"],         "gravity_id":1,"weight":25,  "key":"cyber_atm"},
    # ── NARCOTICS ──
    {"head_id":6,"head":"Narcotics & Drugs",        "sub_id":47, "sub":"NDPS — Cultivated/Processed","act":"NDPS","sections":["20","21"],     "gravity_id":1,"weight":3151,"key":"ndps"},
    {"head_id":6,"head":"Narcotics & Drugs",        "sub_id":48, "sub":"NDPS — Synthetic",    "act":"NDPS","sections":["22","23"],            "gravity_id":1,"weight":3674,"key":"ndps"},
    {"head_id":6,"head":"Narcotics & Drugs",        "sub_id":49, "sub":"Drug Peddling Network","act":"NDPS","sections":["29","25"],           "gravity_id":1,"weight":500, "key":"ndps_network"},
    # ── ARMS ACT ──
    {"head_id":7,"head":"Arms & Explosives",        "sub_id":50, "sub":"Arms Act Violation",  "act":"ARMS","sections":["25","27"],            "gravity_id":1,"weight":409, "key":"arms"},
    {"head_id":7,"head":"Arms & Explosives",        "sub_id":51, "sub":"Explosives Act",      "act":"EXP", "sections":["3","4","5"],           "gravity_id":1,"weight":141, "key":"arms"},
    # ── SC/ST ATROCITIES (from SC/ST CSV: total 2411) ──
    {"head_id":8,"head":"SC/ST Atrocities",         "sub_id":52, "sub":"SC/ST Atrocities Act","act":"SCST","sections":["3","4"],              "gravity_id":1,"weight":2013,"key":"atrocity"},
    {"head_id":8,"head":"SC/ST Atrocities",         "sub_id":53, "sub":"Murder — SC/ST Victim","act":"BNS","sections":["103"],               "gravity_id":1,"weight":94,  "key":"murder"},
    # ── GAMBLING ──
    {"head_id":9,"head":"Gambling & Betting",       "sub_id":54, "sub":"Gambling — Matka",    "act":"KPA","sections":["78"],                  "gravity_id":3,"weight":6506,"key":"gambling"},
    {"head_id":9,"head":"Gambling & Betting",       "sub_id":55, "sub":"Street Gambling",     "act":"KPA","sections":["87"],                  "gravity_id":3,"weight":7365,"key":"gambling"},
    {"head_id":9,"head":"Gambling & Betting",       "sub_id":56, "sub":"Betting",             "act":"KPA","sections":["79","80"],             "gravity_id":3,"weight":601, "key":"gambling"},
    # ── EXCISE ──
    {"head_id":10,"head":"Excise Violations",       "sub_id":57, "sub":"Karnataka Excise Act","act":"KEA","sections":["32","34"],             "gravity_id":3,"weight":10089,"key":"excise"},
    # ── FINANCIAL / ECONOMIC CRIMES ──
    {"head_id":11,"head":"Economic Offences",       "sub_id":58, "sub":"Ponzi / Deposit Scheme","act":"BUDS","sections":["3","4","5"],        "gravity_id":1,"weight":23,  "key":"ponzi"},
    {"head_id":11,"head":"Economic Offences",       "sub_id":59, "sub":"Corruption / Bribery", "act":"PCA","sections":["7","8","13"],         "gravity_id":1,"weight":2,   "key":"corruption"},
    {"head_id":11,"head":"Economic Offences",       "sub_id":60, "sub":"Money Lending Coercion","act":"KPCI","sections":["3","4"],            "gravity_id":2,"weight":20,  "key":"cheating"},
    # ── PUBLIC ORDER ──
    {"head_id":12,"head":"Public Order",            "sub_id":61, "sub":"Rioting",             "act":"BNS","sections":["190","191","194"],     "gravity_id":2,"weight":1500,"key":"riot"},
    {"head_id":12,"head":"Public Order",            "sub_id":62, "sub":"Unlawful Assembly",   "act":"BNS","sections":["187","188"],           "gravity_id":2,"weight":800, "key":"riot"},
    {"head_id":12,"head":"Public Order",            "sub_id":63, "sub":"UAPA Violation",      "act":"UAPA","sections":["13","16","17","18"],  "gravity_id":1,"weight":1,   "key":"terrorism"},
]

# ─────────────────────────────────────────────────────────────
# BRIEF FACTS TEMPLATES — realistic per crime type
# ─────────────────────────────────────────────────────────────
MOTIVES   = ["property dispute","personal enmity","financial dispute","love affair","land dispute","business rivalry","communal tension","domestic feud","road rage"]
WEAPONS   = ["knife","iron rod","sharp object","blunt weapon","country-made pistol","chopper","stone","beer bottle"]
ITEMS     = ["gold jewellery worth Rs.{amt}","cash of Rs.{amt}","two-wheeler (KA-{rto} registration)","laptop and mobile phones worth Rs.{amt}","shop inventory worth Rs.{amt}"]
DRUG_TYPE = ["ganja","heroin","methamphetamine (ice)","MDMA tablets","brown sugar","cocaine","alprazolam tablets"]
LOCATIONS = ["house","shop","road","agricultural land","hotel room","bus stand","railway station","school premises","market area","residential apartment"]
BANKS     = ["SBI","HDFC","ICICI","Axis Bank","Canara Bank","Union Bank","Bank of Baroda","Kotak Mahindra"]
CRYPTO_PLATFORMS = ["Binance","WazirX","CoinDCX","a fake crypto trading app","Telegram crypto group","a WhatsApp investment group"]

def amt():  return f"{random.randint(10,5000)*1000:,}"
def rto():  return f"{random.randint(1,99):02d} {''.join(random.choices('ABCDEFGHJKLMNPQRSTVWXY',k=2))} {random.randint(1000,9999)}"
def phone(): return f"9{random.randint(100000000,999999999)}"
def acct():  return f"{''.join([str(random.randint(0,9)) for _ in range(14)])}"

BRIEF_FACTS = {
    "murder": [
        "On {date} at {time}, the body of {victim} (age {age}) was found at {location} in {district} with multiple stab/injury wounds. Accused {accused} is alleged to have committed the murder due to {motive}. The accused is absconding. FIR registered u/s {sections} of {act}.",
        "Complainant {comp} reported that on {date}, accused {accused} attacked and killed {victim} at {location}. History of {motive} between parties. Witnesses stated accused fled the scene. Case registered u/s {sections} {act}.",
    ],
    "attempt_murder": [
        "On {date}, {victim} (age {age}) was attacked by accused {accused} with {weapon} at {location}. Victim sustained serious injuries and is admitted at District Hospital. Motive: {motive}. Case u/s {sections} {act}.",
    ],
    "hurt": [
        "Complainant {comp} reported that on {date}, accused {accused} assaulted him/her using {weapon} at {location}. Injuries sustained. Motive: {motive}. Case registered u/s {sections} {act}.",
    ],
    "kidnap": [
        "Complainant {comp} reported that {victim} (age {age}) went missing from {location} on {date}. Last seen with {accused}. Case u/s {sections} {act}.",
        "On {date}, accused {accused} abducted {victim} from {location} in a {color} vehicle bearing registration {rto}. Ransom demand received on mobile {phone}.",
    ],
    "robbery": [
        "On {date} at {time}, armed accused {accused} and associates robbed complainant {comp} of {items} at {location}. Accused fled in {color} vehicle. Weapon: {weapon}. Case u/s {sections} {act}.",
    ],
    "burglary": [
        "Complainant {comp} returned home on {date} to find the lock broken and {items} stolen from {location}. Estimated loss: Rs.{amt}. CCTV footage available. Case u/s {sections} {act}.",
    ],
    "theft": [
        "Complainant {comp} reported that {items} were stolen from {location} on {date} between {time} and {time2}. Estimated loss: Rs.{amt}. Case u/s {sections} {act}.",
    ],
    "vehicle_theft": [
        "Complainant {comp} reported that his/her {vehicle} bearing registration {rto} was stolen from {location} on {date}. Vehicle valued at Rs.{amt}. Case u/s {sections} {act}.",
    ],
    "cheating": [
        "Complainant {comp} reported that accused {accused} fraudulently collected Rs.{amt} on pretext of {pretext} and failed to deliver. Case u/s {sections} {act}.",
    ],
    "domestic_violence": [
        "Complainant {comp} reported that her husband/in-laws subjected her to physical and mental cruelty at matrimonial home on {date}. Medical examination conducted at {hospital}. Case u/s {sections} {act}.",
        "Complainant {comp} has been subjected to repeated acts of domestic violence by accused {accused} since {year}. Latest incident on {date} at {location}.",
    ],
    "rape": [
        "Complainant reported sexual assault by accused {accused} at {location} on {date}. Survivor (age {age}) has been medically examined at {hospital}. Case u/s {sections} {act}. Accused is {relation} of survivor.",
    ],
    "molestation": [
        "Complainant {comp} (age {age}) reported that accused {accused} outraged her modesty at {location} on {date} at {time}. Accused is known/unknown. Case u/s {sections} {act}.",
    ],
    "trafficking": [
        "Based on specific intelligence, a raid was conducted at {location} on {date}. Accused {accused} found operating immoral trafficking network. {count} victims rescued. Case u/s {sections} {act}.",
    ],
    "pocso": [
        "Complainant (parent/guardian) reported that accused {accused} (age {acc_age}), who is {relation} to the child, sexually assaulted the minor victim (age {age}) at {location} on/between {date}. Medical examination conducted. Case u/s {sections} {act}.",
    ],
    "child_marriage": [
        "Information received that child marriage arranged for victim (age {age}) with accused {accused}. Intervention made by Child Welfare Committee. Case u/s {sections} {act}.",
    ],
    "child_labour": [
        "Inspector found {count} children (ages {age}-{age2}) employed at {location} without legal authorization. Employer {accused} apprehended. Case u/s {sections} {act}.",
    ],
    # ── CYBER CRIMES ──
    "cyber_investment": [
        "Complainant {comp} reported losing Rs.{amt} to a fraudulent investment scheme. Accused approached via {platform} offering guaranteed returns of {percent}% per month on share/crypto trading. After initial profits of Rs.{small_amt}, account was frozen and accused became unreachable. Transactions traced to accounts in {bank}. Case u/s {sections} {act}.",
        "Complainant {comp} was added to a Telegram/WhatsApp group promising high returns on stock trading. Invested Rs.{amt} across {count} transactions. Platform showed profits but withdrawal blocked. Rs.{amt} lost. Accused untraceable. Case u/s {sections} {act}.",
    ],
    "cyber_money": [
        "Complainant {comp} received a call from accused posing as {bank} customer care. Shared OTP/card details resulting in unauthorized debit of Rs.{amt} from account {acct}. Transactions done via UPI/NEFT to accounts in {bank2}. Case u/s {sections} {act}.",
    ],
    "cyber_otp": [
        "Complainant {comp} received call/SMS claiming KYC update required for {bank} account. Shared OTP. Rs.{amt} debited in {count} transactions. Case u/s {sections} {act}.",
    ],
    "cyber_credit_card": [
        "Complainant {comp} reported unauthorized transactions of Rs.{amt} on credit card ending {card_last4}. Transactions made at online merchants without complainant's knowledge. Case u/s {sections} {act}.",
    ],
    "cyber_digital_arrest": [
        "Complainant {comp} received video call from persons impersonating CBI/ED/Police officers. Accused claimed complainant's Aadhaar/phone number linked to money laundering. Under threat of 'digital arrest', complainant transferred Rs.{amt} to accounts provided by accused. Total loss Rs.{amt}. Case u/s {sections} {act}.",
    ],
    "cyber_social": [
        "Complainant reported that accused created fake profile using complainant's photos on {social_platform} and circulated objectionable content/demanded money. Case u/s {sections} {act}.",
    ],
    "cyber_job": [
        "Complainant {comp} applied for job advertised on {platform}. Accused {accused} collected Rs.{amt} as registration/training/uniform fee and provided no employment. Case u/s {sections} {act}.",
    ],
    "cyber_crypto": [
        "Complainant {comp} invested Rs.{amt} in cryptocurrency through {crypto_platform}. Platform showed gains but withdrawal disabled after additional deposit demanded. Accused unreachable after collecting total of Rs.{amt}. Wallets traced to {country}. Case u/s {sections} {act}.",
    ],
    "cyber_hack": [
        "Complainant {comp} reported unauthorized access to {account_type} account. Accused gained access via phishing link/malware. Data/funds worth Rs.{amt} compromised. IP addresses logged. Case u/s {sections} {act}.",
    ],
    "cyber_deepfake": [
        "Complainant {comp} reported that accused used AI tools to create deepfake video/images using complainant's face for blackmail/extortion. Demanded Rs.{amt}. Content circulated on {social_platform}. Case u/s {sections} {act}.",
    ],
    "cyber_sextortion": [
        "Complainant {comp} reported that after a video call with accused {accused} on {platform}, nude screenshots were captured and used for blackmail. Accused demanded Rs.{amt} to suppress the content. Case u/s {sections} {act}.",
    ],
    "cyber_sim": [
        "Complainant {comp} found mobile number {phone} suddenly non-functional. Investigation revealed accused obtained duplicate SIM using forged documents and used it to access bank accounts. Loss: Rs.{amt}. Case u/s {sections} {act}.",
    ],
    "cyber_phishing": [
        "Complainant {comp} received email/SMS with a link appearing to be from {bank}. After clicking and entering credentials, account deducted of Rs.{amt}. Phishing site hosted at suspect domain. Case u/s {sections} {act}.",
    ],
    "cyber_matrimony": [
        "Complainant {comp} met accused {accused} on matrimony platform. Accused posed as NRI/professional, gained trust over {months} months, then requested Rs.{amt} for customs clearance/emergency. No further contact post payment. Case u/s {sections} {act}.",
    ],
    "cyber_data": [
        "Complainant {comp} (organization) reported that accused {accused}, a former employee, stole confidential data including {data_type} using unauthorized access before resignation. Data found advertised on dark web. Case u/s {sections} {act}.",
    ],
    "cyber_csam": [
        "Cyber Crime unit detected child sexual abuse material being circulated by accused through {platform}. Accused {accused} apprehended. Electronic devices seized. Case u/s {sections} {act}.",
    ],
    "cyber_olx": [
        "Complainant {comp} posted item for sale on OLX. Accused {accused} posed as buyer, sent fake payment screenshot, collected item worth Rs.{amt} without payment. Case u/s {sections} {act}.",
    ],
    "cyber_loanapp": [
        "Complainant {comp} downloaded loan app on mobile. App accessed contacts and photos. After repayment, accused continued harassment, sending morphed objectionable images to contacts. Case u/s {sections} {act}.",
    ],
    "cyber_atm": [
        "Complainant {comp} reported cash/card skimming at ATM at {location}. Rs.{amt} withdrawn without knowledge using cloned card. CCTV analysis ongoing. Case u/s {sections} {act}.",
    ],
    # ── OTHER ──
    "ndps": [
        "Based on specific intelligence, accused {accused} was apprehended at {location} on {date} while in possession of {drug_qty} grams of {drug_type} valued at Rs.{amt}. Substance sent for chemical analysis. Case u/s {sections} {act}.",
    ],
    "ndps_network": [
        "Acting on intelligence, a organized drug network operated by accused {accused} (A1) was busted. Associates {acc2} (A2) and {acc3} (A3) arrested. Total seizure: {drug_qty} kg of {drug_type}. Supply chain from {source_state}. Case u/s {sections} {act}.",
    ],
    "arms": [
        "Accused {accused} apprehended at {location} in possession of {weapon_type} without valid license. Weapon and ammunition seized. Case u/s {sections} {act}.",
    ],
    "atrocity": [
        "Complainant {comp} (SC/ST community member) reported that accused {accused} (of forward caste) committed {offence_type} targeting the complainant due to caste identity at {location} on {date}. Case u/s {sections} {act}.",
    ],
    "gambling": [
        "Based on information, police raided {location} on {date} at {time}. Found {count} persons engaged in gambling. Cash of Rs.{amt} and gambling material seized. Accused {accused} is organizer. Case u/s {sections} {act}.",
    ],
    "excise": [
        "Accused {accused} apprehended at {location} with {qty} litres of illicit liquor/arrack. Material seized and case registered u/s {sections} {act}.",
    ],
    "ponzi": [
        "Complainant {comp} reported that accused {accused} collected Rs.{amt} as investment in an unregistered deposit scheme promising {percent}% monthly returns. Accused absconded after collecting funds from {count} investors. Total fraud: Rs.{total_amt}. Case u/s {sections} {act}.",
    ],
    "corruption": [
        "Complainant {comp} reported that accused public servant {accused} demanded bribe of Rs.{amt} for official work. Trap laid and accused caught red-handed. Case u/s {sections} {act}.",
    ],
    "riot": [
        "On {date}, a group of {count} persons assembled at {location} and engaged in rioting causing damage to property worth Rs.{amt}. Accused {accused} identified as instigator. Case u/s {sections} {act}.",
    ],
    "terrorism": [
        "Case registered based on intelligence input against accused {accused} for activities prejudicial to national security/integrity. Accused linked to banned organization. Seized: {seized}. Case u/s {sections} {act}.",
    ],
    "trafficking": [
        "Based on specific intelligence, a raid was conducted at {location} on {date}. Accused {accused} found operating immoral trafficking network. {count} victims rescued. Case u/s {sections} {act}.",
    ],
}

COLORS    = ["white","black","silver","red","blue","grey","yellow"]
VEHICLES  = ["Honda Activa","Royal Enfield","Toyota Innova","Maruti Swift","Hero Splendor","Bajaj Pulsar","Tata Indica"]
HOSPITALS = ["District Hospital","KMC Hospital","Victoria Hospital","Manipal Hospital","ESIC Hospital"]
RELATIONS = ["known person","neighbor","relative","classmate","colleague","teacher","employer","unknown"]
RELATIONS_ACCUSED = ["relative","known person","neighbor","family friend","unknown person","former partner"]
PRETEXTS  = ["providing government contract","sale of property","business partnership","arranging job abroad","getting bank loan sanctioned"]
SOCIAL    = ["Instagram","Facebook","WhatsApp","Telegram","X (Twitter)","YouTube"]
ACC_TYPES = ["email","social media","internet banking","trading","UPI"]
DATA_TYPES= ["customer database","financial records","source code","employee data","trade secrets"]
SEIZED    = ["literature","communication devices","explosives material","weapons","maps of sensitive locations"]
SOURCE_STATES = ["Andhra Pradesh","Rajasthan","Maharashtra","Kerala","Tamil Nadu","Odisha","Manipur"]
COUNTRIES = ["China","UAE","Southeast Asia","dark web servers"]

def build_facts(key, crime, district):
    templates = BRIEF_FACTS.get(key, BRIEF_FACTS.get("cheating"))
    t = random.choice(templates)
    d = random_date()
    d2 = d + timedelta(hours=random.randint(1,4))
    try:
        return t.format(
            date=d.strftime("%d/%m/%Y"), time=d.strftime("%H:%M"),
            time2=d2.strftime("%H:%M"),
            victim=fake.name(), accused=fake.name(), comp=fake.name(),
            acc2=fake.name(), acc3=fake.name(),
            age=random.randint(18,70), acc_age=random.randint(20,55),
            age2=random.randint(10,14),
            location=f"{random.choice(LOCATIONS)}, {district['name']}",
            district=district["name"],
            motive=random.choice(MOTIVES),
            weapon=random.choice(WEAPONS),
            weapon_type=random.choice(["pistol","country-made revolver","knife","sword"]),
            items=random.choice(ITEMS).format(amt=amt(), rto=rto()),
            amt=amt(), small_amt=f"{random.randint(5,50)*1000:,}",
            total_amt=f"{random.randint(50,500)*100000:,}",
            rto=rto(), phone=phone(), acct=acct(),
            bank=random.choice(BANKS), bank2=random.choice(BANKS),
            card_last4=random.randint(1000,9999),
            drug_type=random.choice(DRUG_TYPE),
            drug_qty=random.randint(10,10000),
            qty=random.randint(10,500),
            platform=random.choice(["OLX","Instagram","Facebook","LinkedIn","Indeed","Telegram","WhatsApp"]),
            crypto_platform=random.choice(CRYPTO_PLATFORMS),
            social_platform=random.choice(SOCIAL),
            account_type=random.choice(ACC_TYPES),
            data_type=random.choice(DATA_TYPES),
            color=random.choice(COLORS),
            vehicle=random.choice(VEHICLES),
            hospital=random.choice(HOSPITALS),
            relation=random.choice(RELATIONS),
            pretext=random.choice(PRETEXTS),
            percent=random.choice([5,10,15,20,30,50,100]),
            count=random.randint(3,50),
            months=random.randint(2,12),
            year=random.randint(2020,2024),
            offence_type=random.choice(["assault","verbal abuse","social boycott","property damage"]),
            source_state=random.choice(SOURCE_STATES),
            country=random.choice(COUNTRIES),
            seized=random.choice(SEIZED),
            sections=", ".join(crime["sections"]),
            act=crime["act"],
        )
    except KeyError:
        return f"Case registered u/s {', '.join(crime['sections'])} of {crime['act']} at {district['name']} on {d.strftime('%d/%m/%Y')}. Investigation in progress."

def random_date(start_year=2022, end_year=2026):
    start = datetime(start_year, 1, 1)
    end   = datetime(2026, 6, 1)
    return start + timedelta(seconds=random.randint(0, int((end-start).total_seconds())))

# ─────────────────────────────────────────────────────────────
# WEIGHTED CRIME SELECTION — proportional to real 2025 counts
# ─────────────────────────────────────────────────────────────
CRIME_WEIGHTS = [c["weight"] for c in CRIME_TAXONOMY]
TOTAL_WEIGHT  = sum(CRIME_WEIGHTS)

def pick_crime():
    return random.choices(CRIME_TAXONOMY, weights=CRIME_WEIGHTS, k=1)[0]

def pick_district():
    # Weight by IPC crime count — more crimes = more FIRs generated
    weights = [d["ipc"] + d["sll"] for d in DISTRICTS]
    return random.choices(DISTRICTS, weights=weights, k=1)[0]

# ─────────────────────────────────────────────────────────────
# LOOKUP TABLES
# ─────────────────────────────────────────────────────────────
CASE_CATEGORIES = [
    {"CaseCategoryID":1,"LookupValue":"FIR"},
    {"CaseCategoryID":2,"LookupValue":"UDR"},
    {"CaseCategoryID":3,"LookupValue":"Zero FIR"},
    {"CaseCategoryID":4,"LookupValue":"PAR"},
]
GRAVITY = [
    {"GravityOffenceID":1,"LookupValue":"Heinous"},
    {"GravityOffenceID":2,"LookupValue":"Non-Heinous"},
    {"GravityOffenceID":3,"LookupValue":"Minor"},
]
CASE_STATUSES = [
    {"CaseStatusID":1,"CaseStatusName":"Under Investigation"},
    {"CaseStatusID":2,"CaseStatusName":"Charge Sheeted"},
    {"CaseStatusID":3,"CaseStatusName":"Closed — Undetected"},
    {"CaseStatusID":4,"CaseStatusName":"Closed — False Case"},
    {"CaseStatusID":5,"CaseStatusName":"Pending Trial"},
    {"CaseStatusID":6,"CaseStatusName":"Conviction"},
    {"CaseStatusID":7,"CaseStatusName":"Acquittal"},
]
RELIGIONS = [
    {"ReligionID":1,"ReligionName":"Hindu"},
    {"ReligionID":2,"ReligionName":"Muslim"},
    {"ReligionID":3,"ReligionName":"Christian"},
    {"ReligionID":4,"ReligionName":"Jain"},
    {"ReligionID":5,"ReligionName":"Buddhist"},
    {"ReligionID":6,"ReligionName":"Sikh"},
]
OCCUPATIONS = [
    {"OccupationID":1,"OccupationName":"Farmer"},
    {"OccupationID":2,"OccupationName":"Government Employee"},
    {"OccupationID":3,"OccupationName":"Private Employee"},
    {"OccupationID":4,"OccupationName":"Business"},
    {"OccupationID":5,"OccupationName":"Student"},
    {"OccupationID":6,"OccupationName":"Daily Wage Worker"},
    {"OccupationID":7,"OccupationName":"Homemaker"},
    {"OccupationID":8,"OccupationName":"Auto/Taxi Driver"},
    {"OccupationID":9,"OccupationName":"Unemployed"},
    {"OccupationID":10,"OccupationName":"Other"},
]
CASTES = [
    {"caste_master_id":1,"caste_master_name":"General"},
    {"caste_master_id":2,"caste_master_name":"OBC"},
    {"caste_master_id":3,"caste_master_name":"SC"},
    {"caste_master_id":4,"caste_master_name":"ST"},
]
RANKS = [
    {"RankID":1,"RankName":"Constable","Hierarchy":10,"Active":1},
    {"RankID":2,"RankName":"Head Constable","Hierarchy":9,"Active":1},
    {"RankID":3,"RankName":"ASI","Hierarchy":8,"Active":1},
    {"RankID":4,"RankName":"PSI","Hierarchy":7,"Active":1},
    {"RankID":5,"RankName":"PI","Hierarchy":6,"Active":1},
    {"RankID":6,"RankName":"CPI","Hierarchy":5,"Active":1},
    {"RankID":7,"RankName":"DSP","Hierarchy":4,"Active":1},
    {"RankID":8,"RankName":"SP","Hierarchy":3,"Active":1},
]
DESIGNATIONS = [
    {"DesignationID":1,"DesignationName":"Station House Officer (SHO)","Active":1,"SortOrder":1},
    {"DesignationID":2,"DesignationName":"Investigating Officer (IO)","Active":1,"SortOrder":2},
    {"DesignationID":3,"DesignationName":"Inspector","Active":1,"SortOrder":3},
    {"DesignationID":4,"DesignationName":"Sub-Inspector","Active":1,"SortOrder":4},
    {"DesignationID":5,"DesignationName":"Constable","Active":1,"SortOrder":5},
]

# ─────────────────────────────────────────────────────────────
# GENERATE POLICE STATIONS (4-10 per district)
# ─────────────────────────────────────────────────────────────
POLICE_STATIONS = []
uid = 1
for d in DISTRICTS:
    # Larger districts get more stations
    total = d["ipc"] + d["sll"]
    n = 10 if total > 50000 else 8 if total > 10000 else 6 if total > 5000 else 4
    for i in range(1, n+1):
        POLICE_STATIONS.append({
            "UnitID":      uid,
            "UnitName":    f"{d['name']} PS-{i}",
            "TypeID":      1,
            "ParentUnit":  None,
            "StateID":     1,
            "DistrictID":  d["id"],
            "Active":      1,
            "lat":         d["lat"] + random.uniform(-0.08, 0.08),
            "lng":         d["lng"] + random.uniform(-0.08, 0.08),
        })
        uid += 1

COURTS = [{"CourtID":i+1,"CourtName":f"{d['name']} District & Sessions Court","DistrictID":d["id"],"StateID":1,"Active":1}
          for i,d in enumerate(DISTRICTS)]

# ─────────────────────────────────────────────────────────────
# GENERATE EMPLOYEES
# ─────────────────────────────────────────────────────────────
def gen_employees(n=500):
    out = []
    for i in range(1, n+1):
        ps = random.choice(POLICE_STATIONS)
        out.append({
            "EmployeeID":    i,
            "DistrictID":    ps["DistrictID"],
            "UnitID":        ps["UnitID"],
            "RankID":        random.choices([1,2,3,4,5,6,7,8], weights=[30,20,15,15,10,5,3,2])[0],
            "DesignationID": random.randint(1,5),
            "KGID":          f"KG{i:07d}",
            "FirstName":     fake.name(),
            "GenderID":      random.choices([1,2], weights=[80,20])[0],
        })
    return out

# ─────────────────────────────────────────────────────────────
# GENERATE FIR CASES
# ─────────────────────────────────────────────────────────────
def gen_cases(n, employees):
    cases, complainants, victims, accuseds = [], [], [], []
    arrests, chargesheeta, act_sections   = [], [], []

    serial = {}
    # Accused pool for repeat offenders (realistic recidivism)
    accused_pool = []
    emp_by_ps = {}
    for e in employees:
        emp_by_ps.setdefault(e["UnitID"], []).append(e)

    for i in range(1, n+1):
        dist   = pick_district()
        crime  = pick_crime()
        ps_options = [p for p in POLICE_STATIONS if p["DistrictID"] == dist["id"]]
        if not ps_options:
            ps_options = POLICE_STATIONS
        ps = random.choice(ps_options)

        cat_weights = [70, 10, 15, 5]
        cat = random.choices(CASE_CATEGORIES, weights=cat_weights)[0]
        gravity = next(g for g in GRAVITY if g["GravityOffenceID"] == crime["gravity_id"])
        status  = random.choices(CASE_STATUSES, weights=[30,25,10,5,15,10,5])[0]
        court   = next((c for c in COURTS if c["DistrictID"] == dist["id"]), COURTS[0])
        emps    = emp_by_ps.get(ps["UnitID"], employees)
        officer = random.choice(emps)

        inc_date = random_date()
        reg_date = inc_date + timedelta(hours=random.randint(1, 72))
        year     = reg_date.year
        key_s    = f"{cat['CaseCategoryID']}-{dist['id']}-{ps['UnitID']}-{year}"
        serial[key_s] = serial.get(key_s, 0) + 1
        crime_no = f"{cat['CaseCategoryID']}{dist['id']:04d}{ps['UnitID']:04d}{year}{serial[key_s]:05d}"
        case_no  = f"{year}{serial[key_s]:05d}"

        lat = ps["lat"] + random.uniform(-0.02, 0.02)
        lng = ps["lng"] + random.uniform(-0.02, 0.02)

        brief = build_facts(crime["key"], crime, dist)

        cid = i
        cases.append({
            "CaseMasterID":        cid,
            "CrimeNo":             crime_no,
            "CaseNo":              case_no,
            "CrimeRegisteredDate": reg_date.strftime("%Y-%m-%d"),
            "PolicePersonID":      officer["EmployeeID"],
            "PoliceStationID":     ps["UnitID"],
            "CaseCategoryID":      cat["CaseCategoryID"],
            "GravityOffenceID":    gravity["GravityOffenceID"],
            "CrimeMajorHeadID":    crime["head_id"],
            "CrimeMinorHeadID":    crime["sub_id"],
            "CaseStatusID":        status["CaseStatusID"],
            "CourtID":             court["CourtID"],
            "IncidentFromDate":    inc_date.strftime("%Y-%m-%d %H:%M:%S"),
            "IncidentToDate":      (inc_date + timedelta(hours=random.randint(0,4))).strftime("%Y-%m-%d %H:%M:%S"),
            "InfoReceivedPSDate":  reg_date.strftime("%Y-%m-%d %H:%M:%S"),
            "latitude":            round(lat, 6),
            "longitude":           round(lng, 6),
            "BriefFacts":          brief,
        })

        # Complainant
        complainants.append({
            "ComplainantID":   i,
            "CaseMasterID":    cid,
            "ComplainantName": fake.name(),
            "AgeYear":         random.randint(18, 75),
            "OccupationID":    random.randint(1, 10),
            "ReligionID":      random.choices([1,2,3,4,5,6], weights=[65,20,7,3,3,2])[0],
            "CasteID":         random.choices([1,2,3,4], weights=[30,40,22,8])[0],
            "GenderID":        random.choices([1,2], weights=[55,45])[0],
        })

        # Victims
        nv = random.choices([1,2,3], weights=[70,20,10])[0]
        for _ in range(nv):
            victims.append({
                "VictimMasterID": len(victims)+1,
                "CaseMasterID":   cid,
                "VictimName":     fake.name(),
                "AgeYear":        random.randint(5, 80),
                "GenderID":       random.choices([1,2], weights=[45,55])[0],
                "VictimPolice":   "1" if random.random() < 0.04 else "0",
            })

        # Accused — 15% repeat offenders
        na = random.choices([1,2,3,4], weights=[55,25,15,5])[0]
        case_acc_ids = []
        for a in range(na):
            if accused_pool and random.random() < 0.15:
                p = random.choice(accused_pool)
                name, age, gender = p["name"], p["age"], p["gender"]
            else:
                name   = fake.name()
                age    = random.randint(18, 55)
                gender = random.choices([1,2], weights=[75,25])[0]
                if len(accused_pool) < 1000:
                    accused_pool.append({"name":name,"age":age,"gender":gender})
            aid = len(accuseds)+1
            accuseds.append({
                "AccusedMasterID": aid,
                "CaseMasterID":    cid,
                "AccusedName":     name,
                "AgeYear":         age,
                "GenderID":        gender,
                "PersonID":        f"A{a+1}",
            })
            case_acc_ids.append(aid)

        # Act/Section
        act_sections.append({
            "CaseMasterID":   cid,
            "ActID":          crime["act"],
            "SectionID":      random.choice(crime["sections"]),
            "ActOrderID":     1,
            "SectionOrderID": 1,
        })

        # Arrest (58% of cases)
        if random.random() < 0.58 and case_acc_ids:
            aid = random.choice(case_acc_ids)
            arr_date = reg_date + timedelta(days=random.randint(1,90))
            arrests.append({
                "ArrestSurrenderID":          len(arrests)+1,
                "CaseMasterID":               cid,
                "ArrestSurrenderTypeID":       random.choice([1,2]),
                "ArrestSurrenderDate":         arr_date.strftime("%Y-%m-%d"),
                "ArrestSurrenderStateId":      1,
                "ArrestSurrenderDistrictId":   dist["id"],
                "PoliceStationID":             ps["UnitID"],
                "IOID":                        officer["EmployeeID"],
                "CourtID":                     court["CourtID"],
                "AccusedMasterID":             aid,
                "IsAccused":                   1,
                "IsComplainantAccused":         0,
            })

        # Chargesheet
        if status["CaseStatusID"] in [2,5,6,7]:
            cs_date = reg_date + timedelta(days=random.randint(30,180))
            chargesheeta.append({
                "CSID":          len(chargesheeta)+1,
                "CaseMasterID":  cid,
                "csdate":        cs_date.strftime("%Y-%m-%d %H:%M:%S"),
                "cstype":        random.choices(["A","B","C"], weights=[65,15,20])[0],
                "PolicePersonID":officer["EmployeeID"],
            })

    return cases, complainants, victims, accuseds, arrests, chargesheeta, act_sections

# ─────────────────────────────────────────────────────────────
# BUILD LOOKUP TABLES FROM TAXONOMY
# ─────────────────────────────────────────────────────────────
def build_lookups():
    heads_seen, subs_seen, acts_seen = {}, {}, {}
    crime_heads, crime_subheads, acts, sections = [], [], [], []

    for c in CRIME_TAXONOMY:
        if c["head_id"] not in heads_seen:
            heads_seen[c["head_id"]] = True
            crime_heads.append({"CrimeHeadID":c["head_id"],"CrimeGroupName":c["head"],"Active":1})
        if c["sub_id"] not in subs_seen:
            subs_seen[c["sub_id"]] = True
            crime_subheads.append({"CrimeSubHeadID":c["sub_id"],"CrimeHeadID":c["head_id"],"CrimeHeadName":c["sub"],"SeqID":c["sub_id"]})
        if c["act"] not in acts_seen:
            acts_seen[c["act"]] = True
            acts.append({"ActCode":c["act"],"ActDescription":c["act"],"ShortName":c["act"],"Active":1})
        for s in c["sections"]:
            sections.append({"SectionCode":s,"ActCode":c["act"],"SectionDescription":f"Section {s} of {c['act']}","Active":1})

    return crime_heads, crime_subheads, acts, sections

# ─────────────────────────────────────────────────────────────
# MAIN
# ─────────────────────────────────────────────────────────────
def main():
    print("=" * 60)
    print("SAKSHI KSP — Synthetic Data Generator")
    print("Based on real Karnataka Police 2025 statistics")
    print("=" * 60)

    crime_heads, crime_subheads, acts, sections = build_lookups()
    employees = gen_employees(500)
    print(f"Districts:       {len(DISTRICTS)}")
    print(f"Police Stations: {len(POLICE_STATIONS)}")
    print(f"Employees:       {len(employees)}")
    print(f"Crime types:     {len(CRIME_TAXONOMY)}")
    print(f"Crime heads:     {len(crime_heads)}")
    print(f"Crime subheads:  {len(crime_subheads)}")
    print(f"Acts:            {len(acts)}")

    cases, complainants, victims, accuseds, arrests, chargesheeta, act_sections = gen_cases(15000, employees)

    print(f"\nGenerating 15,000 FIR records...")
    print(f"Cases:           {len(cases)}")
    print(f"Complainants:    {len(complainants)}")
    print(f"Victims:         {len(victims)}")
    print(f"Accused:         {len(accuseds)}")
    print(f"Arrests:         {len(arrests)}")
    print(f"Chargesheets:    {len(chargesheeta)}")
    print(f"Act Sections:    {len(act_sections)}")

    all_data = {
        "states":          [{"StateID":1,"StateName":"Karnataka","NationalityID":1,"Active":1}],
        "districts":       DISTRICTS,
        "unit_types":      [{"UnitTypeID":1,"UnitTypeName":"Police Station","CityDistState":"District","Hierarchy":5,"Active":1}],
        "units":           POLICE_STATIONS,
        "ranks":           RANKS,
        "designations":    DESIGNATIONS,
        "employees":       employees,
        "courts":          COURTS,
        "case_categories": CASE_CATEGORIES,
        "gravity_offences":GRAVITY,
        "crime_heads":     crime_heads,
        "crime_subheads":  crime_subheads,
        "acts":            acts,
        "sections":        sections,
        "case_statuses":   CASE_STATUSES,
        "religions":       RELIGIONS,
        "occupations":     OCCUPATIONS,
        "castes":          CASTES,
        "cases":           cases,
        "complainants":    complainants,
        "victims":         victims,
        "accuseds":        accuseds,
        "arrests":         arrests,
        "chargesheeta":    chargesheeta,
        "act_sections":    act_sections,
    }

    import os
    os.makedirs("output", exist_ok=True)
    total = 0
    for table, records in all_data.items():
        path = f"output/seed_{table}.json"
        with open(path, "w") as f:
            json.dump(records, f, indent=2, default=str)
        total += len(records)
        print(f"  Written: {path}  ({len(records)} records)")

    print(f"\nTotal records: {total:,}")
    print("Done. Import output/ folder files into Catalyst Data Store.")

if __name__ == "__main__":
    main()
