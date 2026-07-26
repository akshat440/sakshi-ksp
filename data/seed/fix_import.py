"""
SAKSHI KSP — Fix Import Script
Fixes missing FK columns and relationship matrix compliance
Run after main import to patch existing records
"""
import json, os, time, requests
from pathlib import Path

TOKEN      = os.environ.get("CATALYST_AUTH_TOKEN", "")
PROJECT_ID = os.environ.get("CATALYST_PROJECT_ID", "")
BASE_URL   = f"https://api.catalyst.zoho.in/baas/v1/project/{PROJECT_ID}"
HEADERS    = {"Authorization": f"Zoho-oauthtoken {TOKEN}", "Content-Type": "application/json"}
OUTPUT_DIR = Path("output")
BATCH_SIZE = 100

def get_tables():
    r = requests.get(f"{BASE_URL}/table", headers=HEADERS)
    return {t["table_name"]: t["table_id"] for t in r.json().get("data", [])}

def insert_batch(table_id, rows):
    if not rows: return True, ""
    r = requests.post(f"{BASE_URL}/table/{table_id}/row", headers=HEADERS, json=rows)
    return r.status_code in [200, 201], r.text[:300]

def get_row_count(table_id):
    r = requests.get(f"{BASE_URL}/table/{table_id}/row?pageSize=1", headers=HEADERS)
    data = r.json().get("data", {})
    if isinstance(data, dict):
        return data.get("count", 0)
    return len(data)

def main():
    print("SAKSHI KSP — Fix Import (Relationship Matrix Compliance)")
    print(f"Token: {TOKEN[:20]}...")

    if not TOKEN or not PROJECT_ID:
        print("ERROR: Set env vars")
        return

    tables = get_tables()
    print(f"Found {len(tables)} tables\n")

    # ── FIX 1: Re-import CaseMaster WITH all FK columns ──────
    # CaseMaster needs: PolicePersonID, PoliceStationID, 
    # CaseCategoryID, GravityOffenceID, CrimeMajorHeadID,
    # CrimeMinorHeadID, CaseStatusID, CourtID
    print("=" * 50)
    print("FIX 1: CrimeHeadActSection table (missing entirely)")
    print("=" * 50)

    if "CrimeHeadActSection" in tables:
        # Build junction from crime taxonomy
        # CrimeHead → Act → Section mappings
        CRIME_TAXONOMY = [
            (1, "BNS", "103"), (1, "BNS", "104"), (1, "BNS", "109"),
            (1, "BNS", "117"), (1, "BNS", "118"), (1, "BNS", "115"),
            (1, "BNS", "137"), (1, "BNS", "138"),
            (2, "BNS", "309"), (2, "BNS", "310"), (2, "BNS", "305"),
            (2, "BNS", "303"), (2, "BNS", "316"), (2, "BNS", "317"),
            (2, "BNS", "336"), (2, "BNS", "338"),
            (3, "BNS", "63"),  (3, "BNS", "64"),  (3, "BNS", "74"),
            (3, "BNS", "75"),  (3, "BNS", "79"),  (3, "BNS", "80"),
            (3, "BNS", "85"),  (3, "BNS", "86"),
            (3, "DV",  "3"),   (3, "DV",  "4"),   (3, "DV",  "18"),
            (4, "POCSO","4"),  (4, "POCSO","6"),   (4, "POCSO","7"),
            (4, "POCSO","8"),  (4, "POCSO","9"),   (4, "POCSO","10"),
            (5, "IT",  "66"),  (5, "IT",  "66C"),  (5, "IT",  "66D"),
            (5, "IT",  "67"),  (5, "IT",  "67A"),  (5, "IT",  "43"),
            (6, "NDPS","20"),  (6, "NDPS","21"),   (6, "NDPS","22"),
            (6, "NDPS","29"),
            (7, "ARMS","25"),  (7, "ARMS","27"),
            (8, "SCST","3"),   (8, "SCST","4"),
            (9, "KPA", "78"),  (9, "KPA", "87"),   (9, "KPA", "79"),
            (10,"KEA", "32"),  (10,"KEA", "34"),
            (11,"BNS", "316"), (11,"BNS", "317"),
            (12,"BNS", "190"), (12,"BNS", "191"),  (12,"BNS", "194"),
        ]
        rows = [{"CrimeHeadID": r[0], "ActCode": r[1], "SectionCode": r[2]}
                for r in CRIME_TAXONOMY]
        table_id = tables["CrimeHeadActSection"]
        ok, msg = insert_batch(table_id, rows)
        print(f"CrimeHeadActSection: {'OK' if ok else 'FAILED'} — {len(rows)} rows — {msg[:100] if not ok else ''}")
    else:
        print("CrimeHeadActSection table not found — create it first in Catalyst console")
        print("Columns needed: CrimeHeadID (Number), ActCode (Text), SectionCode (Text)")

    # ── FIX 2: Re-import CaseMaster with ALL FK columns ──────
    print("\n" + "=" * 50)
    print("FIX 2: Checking CaseMaster FK columns")
    print("=" * 50)

    cases = json.load(open(OUTPUT_DIR / "seed_cases.json"))
    sample = cases[0]
    print(f"Sample CaseMaster record keys: {list(sample.keys())}")

    # These are the FK columns from relationship matrix
    FK_COLS = [
        "PolicePersonID",   # → Employee.EmployeeID
        "PoliceStationID",  # → Unit.UnitID
        "CaseCategoryID",   # → CaseCategory.CaseCategoryID
        "GravityOffenceID", # → GravityOffence.GravityOffenceID
        "CrimeMajorHeadID", # → CrimeHead.CrimeHeadID
        "CrimeMinorHeadID", # → CrimeSubHead.CrimeSubHeadID
        "CaseStatusID",     # → CaseStatusMaster.CaseStatusID
        "CourtID",          # → Court.CourtID
    ]
    print(f"\nFK columns present in seed data:")
    for col in FK_COLS:
        val = sample.get(col)
        print(f"  {col}: {val} {'✓' if val is not None else '✗ MISSING'}")

    # ── FIX 3: Re-import ArrestSurrender with IsAccused ──────
    print("\n" + "=" * 50)
    print("FIX 3: ArrestSurrender with IsAccused as 0/1")
    print("=" * 50)

    if "ArrestSurrender" in tables:
        arrests = json.load(open(OUTPUT_DIR / "seed_arrests.json"))
        table_id = tables["ArrestSurrender"]

        # Only send allowed fields — store IsAccused as 0/1 integer
        SKIP = {"ArrestSurrenderID","ArrestSurrenderStateId",
                "ArrestSurrenderDistrictId","PoliceStationID",
                "IOID","CourtID","AccusedMasterID","id"}

        rows = []
        for a in arrests:
            row = {}
            for k, v in a.items():
                if k in SKIP: continue
                if v is None: continue
                # Store IsAccused and IsComplainantAccused as integer 0/1
                if k in ("IsAccused", "IsComplainantAccused"):
                    row[k] = 1 if v else 0
                    continue
                if isinstance(v, bool):
                    row[k] = 1 if v else 0
                    continue
                row[k] = v
            rows.append(row)

        print(f"Sample arrest row: {rows[0]}")
        batches = [rows[i:i+BATCH_SIZE] for i in range(0, len(rows), BATCH_SIZE)]
        inserted = 0
        for i, batch in enumerate(batches, 1):
            ok, msg = insert_batch(table_id, batch)
            if ok:
                inserted += len(batch)
                if i % 20 == 0 or i == len(batches):
                    print(f"  Batch {i}/{len(batches)} OK ({inserted})")
            else:
                print(f"  Batch {i}/{len(batches)} FAILED: {msg}")
                break
            time.sleep(0.2)
        print(f"  ArrestSurrender Done: {inserted}/{len(rows)}")

    # ── FIX 4: Verify relationship matrix coverage ────────────
    print("\n" + "=" * 50)
    print("FIX 4: Relationship Matrix Verification")
    print("=" * 50)

    relationships = [
        ("CaseMaster",         "Victim",              "CaseMasterID",   "One-to-Many"),
        ("CaseMaster",         "Accused",             "CaseMasterID",   "One-to-Many"),
        ("CaseMaster",         "ArrestSurrender",     "CaseMasterID",   "One-to-Many"),
        ("CaseMaster",         "ComplainantDetails",  "CaseMasterID",   "One-to-Many"),
        ("CaseMaster",         "ActSectionAssociation","CaseMasterID",  "One-to-Many"),
        ("CaseMaster",         "CaseCategory",        "CaseCategoryID", "Many-to-One"),
        ("CaseMaster",         "GravityOffence",      "GravityOffenceID","Many-to-One"),
        ("CaseMaster",         "CrimeHead",           "CrimeMajorHeadID","Many-to-One"),
        ("CaseMaster",         "CrimeSubHead",        "CrimeMinorHeadID","Many-to-One"),
        ("CaseMaster",         "CaseStatusMaster",    "CaseStatusID",   "Many-to-One"),
        ("CaseMaster",         "Court",               "CourtID",        "Many-to-One"),
        ("CaseMaster",         "Employee",            "PolicePersonID", "Many-to-One"),
        ("CaseMaster",         "Unit",                "PoliceStationID","Many-to-One"),
        ("ArrestSurrender",    "State",               "ArrestSurrenderStateId","Many-to-One"),
        ("ArrestSurrender",    "District",            "ArrestSurrenderDistrictId","Many-to-One"),
        ("ArrestSurrender",    "Court",               "CourtID",        "Many-to-One"),
        ("ArrestSurrender",    "Employee",            "IOID",           "Many-to-One"),
        ("ArrestSurrender",    "Accused",             "AccusedMasterID","Many-to-One"),
        ("ComplainantDetails", "OccupationMaster",    "OccupationID",   "Many-to-One"),
        ("ComplainantDetails", "ReligionMaster",      "ReligionID",     "Many-to-One"),
        ("ComplainantDetails", "CasteMaster",         "CasteID",        "Many-to-One"),
        ("ActSectionAssociation","Act",               "ActID",          "Many-to-One"),
        ("ActSectionAssociation","Section",           "SectionID",      "Many-to-One"),
        ("CrimeSubHead",       "CrimeHead",           "CrimeHeadID",    "Many-to-One"),
        ("CrimeHead",          "CrimeHeadActSection", "CrimeHeadID",    "One-to-Many"),
        ("Act",                "CrimeHeadActSection", "ActCode",        "One-to-Many"),
        ("Act",                "Section",             "ActCode",        "One-to-Many"),
        ("Court",              "District",            "DistrictID",     "Many-to-One"),
        ("District",           "State",               "StateID",        "Many-to-One"),
        ("Unit",               "UnitType",            "TypeID",         "Many-to-One"),
        ("Unit",               "State",               "StateID",        "Many-to-One"),
        ("Unit",               "District",            "DistrictID",     "Many-to-One"),
        ("Employee",           "District",            "DistrictID",     "Many-to-One"),
        ("Employee",           "Unit",                "UnitID",         "Many-to-One"),
        ("Employee",           "Rank",                "RankID",         "Many-to-One"),
        ("Employee",           "Designation",         "DesignationID",  "Many-to-One"),
    ]

    print(f"\n{'Parent':<25} {'Child':<25} {'FK Column':<25} {'Type':<15} {'Status'}")
    print("-" * 100)
    for parent, child, fk, rel_type in relationships:
        parent_ok = parent in tables
        child_ok  = child in tables
        status = "✓ Both tables exist" if parent_ok and child_ok else f"✗ MISSING: {parent if not parent_ok else child}"
        print(f"{parent:<25} {child:<25} {fk:<25} {rel_type:<15} {status}")

    print("\nDone.")

if __name__ == "__main__":
    main()
