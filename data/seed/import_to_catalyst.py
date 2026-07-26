import json, os, time, requests
from pathlib import Path

TOKEN      = os.environ.get("CATALYST_AUTH_TOKEN", "")
PROJECT_ID = os.environ.get("CATALYST_PROJECT_ID", "")
API_DOMAIN = os.environ.get("CATALYST_API_DOMAIN", "https://api.catalyst.zoho.in")
BASE_URL   = f"{API_DOMAIN}/baas/v1/project/{PROJECT_ID}"
HEADERS    = {"Authorization": f"Zoho-oauthtoken {TOKEN}", "Content-Type": "application/json"}
OUTPUT_DIR = Path("output")
BATCH_SIZE = 100

# Set to table names you want to SKIP (already imported successfully)
ALREADY_DONE = {
    "CaseCategory",
    "GravityOffence",
    "CaseStatusMaster",
    "ReligionMaster",
    "OccupationMaster",
    "CasteMaster",
    "CrimeSubHead",
    "Employee",
    "CaseMaster",
    # add any others that succeeded
}

IMPORT_ORDER = [
    ("State","seed_states.json", ["NationalityID"]),
    ("District","seed_districts.json", ["StateID"]),
    ("UnitType","seed_unit_types.json", []),
    ("Rank","seed_ranks.json", []),
    ("Designation","seed_designations.json", []),
    ("CaseCategory","seed_case_categories.json", ["CaseCategoryID"]),
    ("GravityOffence","seed_gravity_offences.json", ["GravityOffenceID"]),
    ("CaseStatusMaster","seed_case_statuses.json", ["CaseStatusID"]),
    ("ReligionMaster","seed_religions.json", ["ReligionID"]),
    ("OccupationMaster","seed_occupations.json", ["OccupationID"]),
    ("CasteMaster","seed_castes.json", ["caste_master_id"]),
    ("CrimeHead","seed_crime_heads.json", ["CrimeHeadID"]),
    ("CrimeSubHead","seed_crime_subheads.json", ["CrimeSubHeadID"]),
    ("Act","seed_acts.json", ["ActCode"]),
    ("Section","seed_sections.json", ["SectionCode","ActCode"]),
    ("Unit","seed_units.json", ["UnitID","TypeID","ParentUnit","StateID","DistrictID"]),
    ("Court","seed_courts.json", ["CourtID","StateID","DistrictID"]),
    ("Employee","seed_employees.json", ["EmployeeID","DistrictID","UnitID","RankID","DesignationID"]),
    ("CaseMaster","seed_cases.json", ["CaseMasterID","PolicePersonID","PoliceStationID","CaseCategoryID","GravityOffenceID","CrimeMajorHeadID","CrimeMinorHeadID","CaseStatusID","CourtID"]),
    ("ComplainantDetails","seed_complainants.json", ["ComplainantID","OccupationID","ReligionID","CasteID"]),
    ("Victim","seed_victims.json", ["VictimMasterID"]),
    ("Accused","seed_accuseds.json", ["AccusedMasterID"]),
    ("ActSectionAssociation","seed_act_sections.json", []),
    ("ArrestSurrender","seed_arrests.json", ["ArrestSurrenderID","ArrestSurrenderStateId","ArrestSurrenderDistrictId","PoliceStationID","IOID","CourtID","AccusedMasterID"]),
    ("ChargesheetDetails","seed_chargesheeta.json", ["CSID","PolicePersonID"]),
]

ALWAYS_SKIP = {"id","lat","lng"}

def get_tables():
    r = requests.get(f"{BASE_URL}/table", headers=HEADERS)
    if r.status_code != 200:
        raise Exception(f"Cannot fetch tables: {r.text}")
    return {t["table_name"]: t["table_id"] for t in r.json().get("data",[])}

def get_row_count(table_id):
    r = requests.get(f"{BASE_URL}/table/{table_id}/row?pageSize=1", headers=HEADERS)
    if r.status_code == 200:
        return len(r.json().get("data", []))
    return -1

def clean_row(row, skip_extra):
    cleaned = {}
    for k, v in row.items():
        if k in ALWAYS_SKIP: continue
        if k in skip_extra: continue
        if v is None: continue
        if k == "Active" or isinstance(v, bool):
            cleaned[k] = "true" if v else "false"
            continue
        cleaned[k] = v
    return cleaned

def insert_batch(table_id, rows, skip_extra):
    payload = [clean_row(r, skip_extra) for r in rows]
    payload = [p for p in payload if p]
    if not payload: return True, ""
    r = requests.post(f"{BASE_URL}/table/{table_id}/row", headers=HEADERS, json=payload)
    return r.status_code in [200,201], r.text[:300]

def main():
    print("SAKSHI KSP - Catalyst Importer v3")
    print(f"Token: {TOKEN[:20]}...")
    print(f"Project: {PROJECT_ID}\n")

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

        # Skip already imported tables
        if table_name in ALREADY_DONE:
            print(f"SKIP {table_name} - already imported")
            continue

        path = OUTPUT_DIR / seed_file
        if not path.exists():
            print(f"SKIP {table_name} - file not found")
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
                if i % 10 == 0 or i == len(batches):
                    print(f"  Batch {i}/{len(batches)} OK ({inserted} so far)")
            else:
                print(f"  Batch {i}/{len(batches)} FAILED: {msg}")
                break
            time.sleep(0.2)
        print(f"  Done: {inserted}/{len(records)}\n")
        total += inserted

    print(f"COMPLETE - Total records imported: {total:,}")

if __name__ == "__main__":
    main()
