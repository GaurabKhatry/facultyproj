CREATE TABLE IF NOT EXISTS department (
    dept_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dept_name VARCHAR(150) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS category (
    cat_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dept_id INTEGER NOT NULL,
    cat_name VARCHAR(100) NOT NULL,
    CONSTRAINT fk_cat_dept FOREIGN KEY (dept_id)
        REFERENCES department(dept_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS project_cycle (
    cycle_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cat_id INTEGER NOT NULL,
    year INTEGER NOT NULL,
    section VARCHAR(20) NOT NULL,
    credit_value DOUBLE PRECISION NOT NULL,
    CONSTRAINT fk_cycle_cat FOREIGN KEY (cat_id)
        REFERENCES category(cat_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS project (
    proj_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    cycle_id INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    budget NUMERIC(10, 2),
    description TEXT,
    CONSTRAINT fk_proj_cycle FOREIGN KEY (cycle_id)
        REFERENCES project_cycle(cycle_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS faculty (
    fac_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    dept_id INTEGER NOT NULL,
    name VARCHAR(150) NOT NULL,
    rank VARCHAR(80) NOT NULL,
    email VARCHAR(200) NOT NULL UNIQUE,
    CONSTRAINT fk_fac_dept FOREIGN KEY (dept_id)
        REFERENCES department(dept_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS student (
    student_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    roll_no VARCHAR(20) NOT NULL UNIQUE,
    name VARCHAR(150) NOT NULL,
    current_year INTEGER NOT NULL CHECK (current_year BETWEEN 1 AND 4),
    current_section VARCHAR(20) NOT NULL
);

CREATE TABLE IF NOT EXISTS faculty_project_roles (
    fac_id INTEGER NOT NULL,
    proj_id INTEGER NOT NULL,
    role_type VARCHAR(30) NOT NULL,
    PRIMARY KEY (fac_id, proj_id, role_type),
    CONSTRAINT fk_fpr_fac FOREIGN KEY (fac_id)
        REFERENCES faculty(fac_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_fpr_proj FOREIGN KEY (proj_id)
        REFERENCES project(proj_id)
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

CREATE TABLE IF NOT EXISTS project_members (
    proj_id INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    contribution_role VARCHAR(100),
    PRIMARY KEY (proj_id, student_id),
    CONSTRAINT fk_pm_proj FOREIGN KEY (proj_id)
        REFERENCES project(proj_id)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT fk_pm_stu FOREIGN KEY (student_id)
        REFERENCES student(student_id)
        ON DELETE RESTRICT ON UPDATE CASCADE
);
