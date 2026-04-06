-- ============================================================
-- FACULTY PROJECTS DATABASE — DDL Schema
-- Tribhuvan University, IOE Pulchowk Campus
-- Normalized to 3NF | 8 relations
-- ============================================================

-- ------------------------------------------------------------
-- 1. DEPARTMENT
-- Root organizational unit. Every category and every faculty
-- member traces back to a department row.
-- ------------------------------------------------------------
CREATE TABLE DEPARTMENT (
    dept_id   INT          PRIMARY KEY AUTO_INCREMENT,
        -- Surrogate key. Auto-generated; used as FK in CATEGORY
        -- and FACULTY. Never displayed to end users.
    dept_name VARCHAR(150) NOT NULL UNIQUE
        -- Human-readable department name, e.g.
        -- "Electronics & Computer Engineering".
        -- UNIQUE prevents duplicate departments.
);

-- ------------------------------------------------------------
-- 2. CATEGORY
-- Classifies what kind of academic project this is:
-- Capstone, Thesis, Minor Project, etc.
-- Belongs to exactly one department.
-- ------------------------------------------------------------
CREATE TABLE CATEGORY (
    cat_id    INT          PRIMARY KEY AUTO_INCREMENT,
        -- Surrogate key. Referenced by PROJECT_CYCLE.
    dept_id   INT          NOT NULL,
        -- FK → DEPARTMENT.dept_id.
        -- Indicates which department offers this project type.
    cat_name  VARCHAR(100) NOT NULL,
        -- Label for the category, e.g.  AI, Datbase, Network, Embedded, Systems

    CONSTRAINT fk_cat_dept FOREIGN KEY (dept_id)
        REFERENCES DEPARTMENT(dept_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- 3. PROJECT_CYCLE
-- Groups projects by year, class section, and credit value.
-- A single category can run multiple times (one per year/section).
-- E.g. "AI 2024 Section AB1 (25 credits)".
-- ------------------------------------------------------------
CREATE TABLE PROJECT_CYCLE (
    cycle_id     INT          PRIMARY KEY AUTO_INCREMENT,
        -- Surrogate key. Referenced by PROJECT.
    cat_id       INT          NOT NULL,
        -- FK → CATEGORY.cat_id.
        -- Identifies which project type this cycle belongs to.
    year         INT          NOT NULL,
        -- Academic year this cycle runs, e.g. 2024.
        -- Distinguishes the same category run across different years.
    section      VARCHAR(20)  NOT NULL,
        -- Class section, e.g. "A", "AB1".
        -- Useful when a category runs for multiple parallel sections
        -- in the same academic year.
    credit_value FLOAT        NOT NULL,
        -- Academic credit hours for projects in this cycle, e.g. 25
        -- Stored here because credit may differ across years or sections.

    CONSTRAINT fk_cycle_cat FOREIGN KEY (cat_id)
        REFERENCES CATEGORY(cat_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- 4. PROJECT
-- An individual project instance with its own title, budget,
-- and description. The core entity of the system.
-- Belongs to exactly one cycle (which anchors it to a
-- category and department via the chain: cycle→category→dept).
-- ------------------------------------------------------------
CREATE TABLE PROJECT (
    proj_id     INT            PRIMARY KEY AUTO_INCREMENT,
        -- Surrogate key. Referenced by both junction tables.
    cycle_id    INT            NOT NULL,
        -- FK → PROJECT_CYCLE.cycle_id. NOT NULL — every project
        -- must belong to a specific year/section/category batch.
    title       VARCHAR(255)   NOT NULL,
        -- Full project title as it appears in academic records,
        -- e.g. "Smart Irrigation System Using IoT".
    budget      DECIMAL(10, 2) NULL,
        -- Allocated funding in local currency (NPR).
        -- NULL allowed if no budget is formally assigned.
    description TEXT           NULL,
        -- Free-text abstract: problem statement, objectives,
        -- approach. Used for search and reporting.

    CONSTRAINT fk_proj_cycle FOREIGN KEY (cycle_id)
        REFERENCES PROJECT_CYCLE(cycle_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- 5. FACULTY
-- Academic staff records. Tracks department affiliation,
-- rank, and contact email.
-- A faculty member can appear in many FACULTY_PROJECT_ROLES rows
-- with different role types and/or projects.
-- ------------------------------------------------------------
CREATE TABLE FACULTY (
    fac_id  INT          PRIMARY KEY AUTO_INCREMENT,
        -- Surrogate key. Referenced by FACULTY_PROJECT_ROLES.
    dept_id INT          NOT NULL,
        -- FK → DEPARTMENT.dept_id. Captures which department
        -- employs this faculty member. Used for load balancing
        -- and supervision eligibility.
    name    VARCHAR(150) NOT NULL,
        -- Full name, e.g. "Dr. Sushil Bhandari".
    rank    VARCHAR(80)  NOT NULL,
        -- Academic designation, e.g. "Assistant Professor",
        -- "Associate Professor", "Professor".
    email   VARCHAR(200) NOT NULL UNIQUE,
        -- Institutional email. UNIQUE — no two faculty share
        -- an address. Used as a natural contact identifier.
        -- use firstname.lastname@pcampus.edu.np format to ensure consistency.

    CONSTRAINT fk_fac_dept FOREIGN KEY (dept_id)
        REFERENCES DEPARTMENT(dept_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- 6. STUDENT
-- Academic records for enrolled students.
-- A student can participate in multiple projects over their
-- academic career via the PROJECT_MEMBERS junction table.
-- ------------------------------------------------------------
CREATE TABLE STUDENT (
    student_id      INT         PRIMARY KEY AUTO_INCREMENT,
        -- Surrogate key. Referenced by PROJECT_MEMBERS.
    roll_no         VARCHAR(20) NOT NULL UNIQUE,
        -- Official roll number from the institution,
        -- e.g. "080BCT031". UNIQUE natural identifier —
        -- appears on transcripts and official documents.
    name            VARCHAR(150) NOT NULL,
        -- Full name as on academic records.
    current_year    INT          NOT NULL,
        -- Current year of study (1–4 for a 4-year BE program).
        -- Atomic integer column; kept separate from section per 1NF.
    current_section VARCHAR(20)  NOT NULL
        -- Section the student is currently in, e.g. "AB1".
        -- Independent of current_year: multiple sections can
        -- exist within the same year.
);

-- ------------------------------------------------------------
-- 7. FACULTY_PROJECT_ROLES  (M:N junction)
-- Resolves the many-to-many relationship between FACULTY
-- and PROJECT. Role type is included in the composite PK,
-- allowing one faculty member to hold multiple distinct
-- roles on the same project (e.g. Supervisor AND Helper).
-- ------------------------------------------------------------
CREATE TABLE FACULTY_PROJECT_ROLES (
    fac_id    INT         NOT NULL,
        -- FK → FACULTY.fac_id. Part of composite PK.
    proj_id   INT         NOT NULL,
        -- FK → PROJECT.proj_id. Part of composite PK.
    role_type VARCHAR(30) NOT NULL,
        -- The specific role this faculty holds on this project.
        -- Part of composite PK — including it allows one person
        -- to hold several distinct roles on the same project.
        -- Constrained to the four official role values below.
        --   "Supervisor"         — primary academic guide;
        --                          responsible for day-to-day
        --                          mentorship and progress.
        --   "Internal Evaluator" — departmental assessor who
        --                          grades the final presentation.
        --   "External Evaluator" — assessor from outside the
        --                          department or institution.
        --   "Helper"             — supporting faculty who assists
        --                          without a formal evaluative role.

    PRIMARY KEY (fac_id, proj_id, role_type),

    CONSTRAINT fk_fpr_fac  FOREIGN KEY (fac_id)
        REFERENCES FACULTY(fac_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,

    CONSTRAINT fk_fpr_proj FOREIGN KEY (proj_id)
        REFERENCES PROJECT(proj_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,

    CONSTRAINT ck_role_type CHECK (
        role_type IN (
            'Supervisor',
            'Internal Evaluator',
            'External Evaluator',
            'Helper'
        )
    )
);

-- ------------------------------------------------------------
-- 8. PROJECT_MEMBERS  (M:N junction)
-- Resolves the many-to-many relationship between STUDENT
-- and PROJECT. One student may work on multiple projects;
-- one project may have multiple student members.
-- contribution_role is optional: the same student can hold
-- different informal roles across different projects.
-- ------------------------------------------------------------
CREATE TABLE PROJECT_MEMBERS (
    proj_id           INT         NOT NULL,
        -- FK → PROJECT.proj_id. Part of composite PK.
    student_id        INT         NOT NULL,
        -- FK → STUDENT.student_id. Part of composite PK.
    contribution_role VARCHAR(100) NULL,
        -- Optional free-text description of this student's
        -- specific contribution, e.g. "Hardware Design",
        -- "ML Model Training", "Frontend Development".
        -- NULL allowed when no formal role is assigned.
        -- Depends on the full (proj_id, student_id) key:
        -- the same student can have different roles on
        -- different projects (no partial dependency → 2NF ok).

    PRIMARY KEY (proj_id, student_id),

    CONSTRAINT fk_pm_proj FOREIGN KEY (proj_id)
        REFERENCES PROJECT(proj_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,

    CONSTRAINT fk_pm_stu  FOREIGN KEY (student_id)
        REFERENCES STUDENT(student_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);