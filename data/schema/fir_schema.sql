-- ============================================================
-- SAKSHI KSP PLATFORM — COMPLETE FIR DATABASE SCHEMA
-- Catalyst Data Store (MySQL-compatible)
-- All 20 tables from ER Diagram + extensions
-- ============================================================

-- ─── LOOKUP / REFERENCE TABLES ───────────────────────────────

CREATE TABLE IF NOT EXISTS State (
  StateID       INT AUTO_INCREMENT PRIMARY KEY,
  StateName     VARCHAR(100) NOT NULL,
  NationalityID INT,
  Active        TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS District (
  DistrictID   INT AUTO_INCREMENT PRIMARY KEY,
  DistrictName VARCHAR(100) NOT NULL,
  StateID      INT NOT NULL,
  Active       TINYINT(1) DEFAULT 1,
  FOREIGN KEY (StateID) REFERENCES State(StateID)
);

CREATE TABLE IF NOT EXISTS UnitType (
  UnitTypeID   INT AUTO_INCREMENT PRIMARY KEY,
  UnitTypeName VARCHAR(100) NOT NULL,
  CityDistState VARCHAR(20),
  Hierarchy    INT,
  Active       TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS Unit (
  UnitID       INT AUTO_INCREMENT PRIMARY KEY,
  UnitName     VARCHAR(150) NOT NULL,
  TypeID       INT,
  ParentUnit   INT,
  NationalityID INT,
  StateID      INT,
  DistrictID   INT,
  Active       TINYINT(1) DEFAULT 1,
  FOREIGN KEY (TypeID)     REFERENCES UnitType(UnitTypeID),
  FOREIGN KEY (StateID)    REFERENCES State(StateID),
  FOREIGN KEY (DistrictID) REFERENCES District(DistrictID)
);

CREATE TABLE IF NOT EXISTS Rank (
  RankID    INT AUTO_INCREMENT PRIMARY KEY,
  RankName  VARCHAR(100) NOT NULL,
  Hierarchy INT,
  Active    TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS Designation (
  DesignationID   INT AUTO_INCREMENT PRIMARY KEY,
  DesignationName VARCHAR(100) NOT NULL,
  Active          TINYINT(1) DEFAULT 1,
  SortOrder       INT
);

CREATE TABLE IF NOT EXISTS Employee (
  EmployeeID          INT AUTO_INCREMENT PRIMARY KEY,
  DistrictID          INT,
  UnitID              INT,
  RankID              INT,
  DesignationID       INT,
  KGID                VARCHAR(20) UNIQUE,
  FirstName           VARCHAR(100) NOT NULL,
  EmployeeDOB         DATE,
  GenderID            INT,
  BloodGroupID        INT,
  PhysicallyChallenged TINYINT(1) DEFAULT 0,
  AppointmentDate     DATE,
  FOREIGN KEY (DistrictID)    REFERENCES District(DistrictID),
  FOREIGN KEY (UnitID)        REFERENCES Unit(UnitID),
  FOREIGN KEY (RankID)        REFERENCES Rank(RankID),
  FOREIGN KEY (DesignationID) REFERENCES Designation(DesignationID)
);

CREATE TABLE IF NOT EXISTS Court (
  CourtID    INT AUTO_INCREMENT PRIMARY KEY,
  CourtName  VARCHAR(150) NOT NULL,
  DistrictID INT,
  StateID    INT,
  Active     TINYINT(1) DEFAULT 1,
  FOREIGN KEY (DistrictID) REFERENCES District(DistrictID),
  FOREIGN KEY (StateID)    REFERENCES State(StateID)
);

CREATE TABLE IF NOT EXISTS CaseCategory (
  CaseCategoryID INT AUTO_INCREMENT PRIMARY KEY,
  LookupValue    VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS GravityOffence (
  GravityOffenceID INT AUTO_INCREMENT PRIMARY KEY,
  LookupValue      VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS CrimeHead (
  CrimeHeadID    INT AUTO_INCREMENT PRIMARY KEY,
  CrimeGroupName VARCHAR(150) NOT NULL,
  Active         TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS CrimeSubHead (
  CrimeSubHeadID INT AUTO_INCREMENT PRIMARY KEY,
  CrimeHeadID    INT NOT NULL,
  CrimeHeadName  VARCHAR(150) NOT NULL,
  SeqID          INT,
  FOREIGN KEY (CrimeHeadID) REFERENCES CrimeHead(CrimeHeadID)
);

CREATE TABLE IF NOT EXISTS Act (
  ActCode        VARCHAR(20) PRIMARY KEY,
  ActDescription VARCHAR(255) NOT NULL,
  ShortName      VARCHAR(50),
  Active         TINYINT(1) DEFAULT 1
);

CREATE TABLE IF NOT EXISTS Section (
  SectionCode        VARCHAR(20) NOT NULL,
  ActCode            VARCHAR(20) NOT NULL,
  SectionDescription VARCHAR(255),
  Active             TINYINT(1) DEFAULT 1,
  PRIMARY KEY (SectionCode, ActCode),
  FOREIGN KEY (ActCode) REFERENCES Act(ActCode)
);

CREATE TABLE IF NOT EXISTS CrimeHeadActSection (
  CrimeHeadID INT NOT NULL,
  ActCode     VARCHAR(20) NOT NULL,
  SectionCode VARCHAR(20) NOT NULL,
  FOREIGN KEY (CrimeHeadID) REFERENCES CrimeHead(CrimeHeadID),
  FOREIGN KEY (ActCode)     REFERENCES Act(ActCode)
);

CREATE TABLE IF NOT EXISTS CaseStatusMaster (
  CaseStatusID   INT AUTO_INCREMENT PRIMARY KEY,
  CaseStatusName VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS OccupationMaster (
  OccupationID   INT AUTO_INCREMENT PRIMARY KEY,
  OccupationName VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS ReligionMaster (
  ReligionID   INT AUTO_INCREMENT PRIMARY KEY,
  ReligionName VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS CasteMaster (
  caste_master_id   INT AUTO_INCREMENT PRIMARY KEY,
  caste_master_name VARCHAR(100) NOT NULL
);

-- ─── CORE CASE TABLES ────────────────────────────────────────

CREATE TABLE IF NOT EXISTS CaseMaster (
  CaseMasterID        INT AUTO_INCREMENT PRIMARY KEY,
  CrimeNo             VARCHAR(30) UNIQUE NOT NULL,
  CaseNo              VARCHAR(20),
  CrimeRegisteredDate DATE NOT NULL,
  PolicePersonID      INT,
  PoliceStationID     INT,
  CaseCategoryID      INT,
  GravityOffenceID    INT,
  CrimeMajorHeadID    INT,
  CrimeMinorHeadID    INT,
  CaseStatusID        INT,
  CourtID             INT,
  IncidentFromDate    DATETIME,
  IncidentToDate      DATETIME,
  InfoReceivedPSDate  DATETIME,
  latitude            DECIMAL(10, 8),
  longitude           DECIMAL(11, 8),
  BriefFacts          TEXT,
  FOREIGN KEY (PolicePersonID)   REFERENCES Employee(EmployeeID),
  FOREIGN KEY (PoliceStationID)  REFERENCES Unit(UnitID),
  FOREIGN KEY (CaseCategoryID)   REFERENCES CaseCategory(CaseCategoryID),
  FOREIGN KEY (GravityOffenceID) REFERENCES GravityOffence(GravityOffenceID),
  FOREIGN KEY (CrimeMajorHeadID) REFERENCES CrimeHead(CrimeHeadID),
  FOREIGN KEY (CrimeMinorHeadID) REFERENCES CrimeSubHead(CrimeSubHeadID),
  FOREIGN KEY (CaseStatusID)     REFERENCES CaseStatusMaster(CaseStatusID),
  FOREIGN KEY (CourtID)          REFERENCES Court(CourtID)
);

CREATE TABLE IF NOT EXISTS ComplainantDetails (
  ComplainantID   INT AUTO_INCREMENT PRIMARY KEY,
  CaseMasterID    INT NOT NULL,
  ComplainantName VARCHAR(150) NOT NULL,
  AgeYear         INT,
  OccupationID    INT,
  ReligionID      INT,
  CasteID         INT,
  GenderID        INT,
  FOREIGN KEY (CaseMasterID)   REFERENCES CaseMaster(CaseMasterID),
  FOREIGN KEY (OccupationID)   REFERENCES OccupationMaster(OccupationID),
  FOREIGN KEY (ReligionID)     REFERENCES ReligionMaster(ReligionID),
  FOREIGN KEY (CasteID)        REFERENCES CasteMaster(caste_master_id)
);

CREATE TABLE IF NOT EXISTS Victim (
  VictimMasterID INT AUTO_INCREMENT PRIMARY KEY,
  CaseMasterID   INT NOT NULL,
  VictimName     VARCHAR(150),
  AgeYear        INT,
  GenderID       INT,
  VictimPolice   VARCHAR(5) DEFAULT '0',
  FOREIGN KEY (CaseMasterID) REFERENCES CaseMaster(CaseMasterID)
);

CREATE TABLE IF NOT EXISTS Accused (
  AccusedMasterID INT AUTO_INCREMENT PRIMARY KEY,
  CaseMasterID    INT NOT NULL,
  AccusedName     VARCHAR(150),
  AgeYear         INT,
  GenderID        INT,
  PersonID        VARCHAR(10),
  FOREIGN KEY (CaseMasterID) REFERENCES CaseMaster(CaseMasterID)
);

CREATE TABLE IF NOT EXISTS ActSectionAssociation (
  CaseMasterID  INT NOT NULL,
  ActID         VARCHAR(20) NOT NULL,
  SectionID     VARCHAR(20) NOT NULL,
  ActOrderID    INT,
  SectionOrderID INT,
  FOREIGN KEY (CaseMasterID) REFERENCES CaseMaster(CaseMasterID),
  FOREIGN KEY (ActID)        REFERENCES Act(ActCode)
);

CREATE TABLE IF NOT EXISTS ArrestSurrender (
  ArrestSurrenderID       INT AUTO_INCREMENT PRIMARY KEY,
  CaseMasterID            INT NOT NULL,
  ArrestSurrenderTypeID   INT,
  ArrestSurrenderDate     DATE,
  ArrestSurrenderStateId  INT,
  ArrestSurrenderDistrictId INT,
  PoliceStationID         INT,
  IOID                    INT,
  CourtID                 INT,
  AccusedMasterID         INT,
  IsAccused               TINYINT(1) DEFAULT 1,
  IsComplainantAccused    TINYINT(1) DEFAULT 0,
  FOREIGN KEY (CaseMasterID)              REFERENCES CaseMaster(CaseMasterID),
  FOREIGN KEY (ArrestSurrenderStateId)    REFERENCES State(StateID),
  FOREIGN KEY (ArrestSurrenderDistrictId) REFERENCES District(DistrictID),
  FOREIGN KEY (PoliceStationID)           REFERENCES Unit(UnitID),
  FOREIGN KEY (IOID)                      REFERENCES Employee(EmployeeID),
  FOREIGN KEY (CourtID)                   REFERENCES Court(CourtID),
  FOREIGN KEY (AccusedMasterID)           REFERENCES Accused(AccusedMasterID)
);

CREATE TABLE IF NOT EXISTS ChargesheetDetails (
  CSID           INT AUTO_INCREMENT PRIMARY KEY,
  CaseMasterID   INT NOT NULL,
  csdate         DATETIME,
  cstype         CHAR(1),
  PolicePersonID INT,
  FOREIGN KEY (CaseMasterID)   REFERENCES CaseMaster(CaseMasterID),
  FOREIGN KEY (PolicePersonID) REFERENCES Employee(EmployeeID)
);

-- ─── SAKSHI EXTENSION TABLES (beyond original schema) ────────

-- Risk scores computed by ML pipeline
CREATE TABLE IF NOT EXISTS AccusedRiskScore (
  RiskScoreID     INT AUTO_INCREMENT PRIMARY KEY,
  AccusedMasterID INT NOT NULL,
  RiskTier        VARCHAR(10) NOT NULL,  -- LOW / MEDIUM / HIGH
  RiskScore       DECIMAL(5,4),
  ComputedAt      DATETIME DEFAULT CURRENT_TIMESTAMP,
  ShapValues      TEXT,                  -- JSON string of SHAP feature contributions
  FOREIGN KEY (AccusedMasterID) REFERENCES Accused(AccusedMasterID)
);

-- Crime hotspot clusters from DBSCAN
CREATE TABLE IF NOT EXISTS CrimeHotspot (
  HotspotID    INT AUTO_INCREMENT PRIMARY KEY,
  DistrictID   INT,
  ClusterID    INT,
  CentroidLat  DECIMAL(10,8),
  CentroidLng  DECIMAL(11,8),
  CrimeCount   INT,
  CrimeCategory VARCHAR(50),
  ComputedAt   DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (DistrictID) REFERENCES District(DistrictID)
);

-- Audit log for every AI query (RBAC compliance)
CREATE TABLE IF NOT EXISTS AuditLog (
  LogID        INT AUTO_INCREMENT PRIMARY KEY,
  UserID       VARCHAR(100),
  UserRole     VARCHAR(50),
  Endpoint     VARCHAR(200),
  QueryText    TEXT,
  CaseIDsAccessed TEXT,
  IPAddress    VARCHAR(50),
  CreatedAt    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ─── INDEXES FOR PERFORMANCE ──────────────────────────────────

CREATE INDEX idx_casemaster_date       ON CaseMaster(CrimeRegisteredDate);
CREATE INDEX idx_casemaster_station    ON CaseMaster(PoliceStationID);
CREATE INDEX idx_casemaster_district   ON CaseMaster(PoliceStationID, CaseCategoryID);
CREATE INDEX idx_casemaster_location   ON CaseMaster(latitude, longitude);
CREATE INDEX idx_accused_name          ON Accused(AccusedName, AgeYear);
CREATE INDEX idx_victim_case           ON Victim(CaseMasterID);
CREATE INDEX idx_arrest_accused        ON ArrestSurrender(AccusedMasterID);
CREATE INDEX idx_complainant_case      ON ComplainantDetails(CaseMasterID);
