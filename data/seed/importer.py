import json, os, time, requests
from pathlib import Path

TOKEN      = os.environ.get("CATALYST_AUTH_TOKEN", "")
PROJECT_ID = os.environ.get("CATALYST_PROJECT_ID", "")
BASE_URL   = f"https://api.catalyst.zoho.in/baas/v1/project/{PROJECT_ID}"
HEADERS    = {"Authorization": f"Zoho-oauthtoken {TOKEN}", "Content-Type": "application/json"}
OUTPUT_DIR = Path("output")
BATCH_SIZE = 100

ALREADY_DONE = {
    "CaseCategory","GravityOffence","CaseStatusMaster","ReligionMaster",
    "OccupationMaster","CasteMaster","CrimeHead","CrimeSubHead",
    "Act","Section","Employee","CaseMaster","ComplainantDetails"
}

IMPORT_ORDER = [
    ("State",                "seed_states.json",          ["NationalityID"]),
    ("District",             "seed_districts.json",       ["StateID"]),
    ("UnitType",             "seed_unit_types.json",      []),
    ("Rank",                 "seed_ranks.json",           []),
    ("Designation",          "seed_designations.json",    []),
    ("Unit",                 "seed_units.json",           ["UnitID","TypeID","ParentUnit","StateID","DistrictID"]),
    ("Court",                "seed_courts.json",          ["CourtID","StateID","DistrictID"]),
    ("Victim",               "seed_victims.json",         ["VictimMasterID"]),
    ("Accused",              "seed_accuseds.json",        ["AccusedMasterID"]),
    ("ActSectionAssociation","seed_act_sections.json",    []),
    ("ArrestSurrender",      "seed_arrests.json",         ["ArrestSurrenderID","ArrestSurrenderStateId","ArrestSurrenderDistrictId","PoliceStationID","IOID","CourtID","AccusedMasterID","IsAccused","IsComplainantAccused"]),
    ("ChargesheetDetails",   "seed_chargesheeta.json",    ["CSID","PolicePersonID"]),
]

ALWAYS_SKIP = {"id","lat","lng","Active","active","NationalityID"}

def get_tables():
    r = requests.get(f"{BASE_URL}/table", headers=HEADERS)
    return {t["table_name"]: t["table_id"] for t in r.json().get("data",[])}

def clean_row(row, skip_extra):
    cleaned = {}
    for k, v in row.items():
        if k in ALWAYS_SKIP: continue
        if k in skip_extra: continue
        if v is None: continue
        if isinstance(v, bool): continue
        cleaned[k] = v
    return cleaned

def insert_batch(table_id, rows, skip_extra):
    payload = [clean_row(r, skip_extra) for r in rows]
    payload = [p for p in payload if p]
    if not payload: return True, ""
    r = requests.post(f"{BASE_URL}/table/{table_id}/row", headers=HEADERS, json=payload)
    return r.status_code in [200,201], r.text[:300]

def main():
    print("SAKSHI KSP - Importer v5")
    if not TOKEN or not PROJECT_ID:
        print("ERROR: Set env vars")
        return
    if not OUTPUT_DIR.exists():
        print("ERROR: output/ not found")
        return

    tables = get_tables()
    print(f"Found {len(tables)} tables\n")
    total = 0

    for table_name, seed_file, skip_extra in IMPORT_ORDER:
        if table_name in ALREADY_DONE:
            print(f"SKIP {table_name} - already done")
            continue
        path = OUTPUT_DIR / seed_file
        if not path.exists():
            print(f"SKIP {table_name} - no file")
            continue
        if table_name not in tables:
            print(f"SKIP {table_name} - not in Catalyst")
            continue

        records = json.load(open(path))
        if not records: continue
        table_id = tables[table_name]
        print(f"Importing {table_name} ({len(records)} records)...")
        batches = [records[i:i+BATCH_SIZE] for i in range(0,len(records),BATCH_SIZE)]
        inserted = 0
        for i, batch in enumerate(batches, 1):
            ok, msg = insert_batch(table_id, batch, set(skip_extra))
            if ok:
                inserted += len(batch)
                if i % 20 == 0 or i == len(batches):
                    print(f"  Batch {i}/{len(batches)} OK ({inserted})")
            else:
                print(f"  Batch {i}/{len(batches)} FAILED: {msg}")
                break
            time.sleep(0.2)
        print(f"  Done: {inserted}/{len(records)}\n")
        total += inserted

    print(f"COMPLETE - Total: {total:,}")

if __name__ == "__main__":
    main()
