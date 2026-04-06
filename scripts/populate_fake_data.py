#!/usr/bin/env python3
import os
import random

import psycopg2
from faker import Faker


fake = Faker()
random.seed(42)
Faker.seed(42)


def get_connection() -> psycopg2.extensions.connection:
    db_url = os.getenv(
        "DATABASE_URL", "postgresql://dbms_user:dbms_pass@localhost:5432/dbms_proj"
    )
    return psycopg2.connect(db_url)


def create_departments(cur) -> list[int]:
    names = [
        "Electronics and Computer Engineering",
        "Civil Engineering",
        "Mechanical Engineering",
        "Electrical Engineering",
    ]
    ids = []
    for name in names:
        cur.execute(
            """
            INSERT INTO department (dept_name)
            VALUES (%s)
            ON CONFLICT (dept_name) DO UPDATE SET dept_name = EXCLUDED.dept_name
            RETURNING dept_id
            """,
            (name,),
        )
        ids.append(cur.fetchone()[0])
    return ids


def create_categories(cur, dept_ids: list[int]) -> list[int]:
    labels = ["AI", "Database", "Network", "Embedded", "Systems"]
    ids = []
    for dept_id in dept_ids:
        for label in labels:
            cur.execute(
                "INSERT INTO category (dept_id, cat_name) VALUES (%s, %s) RETURNING cat_id",
                (dept_id, label),
            )
            ids.append(cur.fetchone()[0])
    return ids


def create_cycles(cur, category_ids: list[int]) -> list[int]:
    ids = []
    for cat_id in category_ids:
        for year in (2024, 2025):
            section = random.choice(["A", "B", "AB1"])
            credits = random.choice([20.0, 22.5, 25.0])
            cur.execute(
                """
                INSERT INTO project_cycle (cat_id, year, section, credit_value)
                VALUES (%s, %s, %s, %s)
                RETURNING cycle_id
                """,
                (cat_id, year, section, credits),
            )
            ids.append(cur.fetchone()[0])
    return ids


def create_projects(cur, cycle_ids: list[int]) -> list[int]:
    ids = []
    for cycle_id in cycle_ids:
        for _ in range(2):
            title = fake.sentence(nb_words=5).rstrip(".")
            budget = round(random.uniform(50000, 250000), 2)
            description = fake.paragraph(nb_sentences=3)
            cur.execute(
                """
                INSERT INTO project (cycle_id, title, budget, description)
                VALUES (%s, %s, %s, %s)
                RETURNING proj_id
                """,
                (cycle_id, title, budget, description),
            )
            ids.append(cur.fetchone()[0])
    return ids


def create_faculty(cur, dept_ids: list[int]) -> list[int]:
    ranks = ["Assistant Professor", "Associate Professor", "Professor"]
    ids = []
    for dept_id in dept_ids:
        for _ in range(5):
            name = fake.name()
            email = f"{name.lower().replace(' ', '.')}@pcampus.edu.np"
            cur.execute(
                """
                INSERT INTO faculty (dept_id, name, rank, email)
                VALUES (%s, %s, %s, %s)
                ON CONFLICT (email) DO NOTHING
                RETURNING fac_id
                """,
                (dept_id, name, random.choice(ranks), email),
            )
            row = cur.fetchone()
            if row:
                ids.append(row[0])
    return ids


def create_students(cur, count: int = 60) -> list[int]:
    ids = []
    for index in range(1, count + 1):
        roll_no = f"080BCT{index:03d}"
        cur.execute(
            """
            INSERT INTO student (roll_no, name, current_year, current_section)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (roll_no) DO NOTHING
            RETURNING student_id
            """,
            (
                roll_no,
                fake.name(),
                random.randint(1, 4),
                random.choice(["A", "B", "AB1"]),
            ),
        )
        row = cur.fetchone()
        if row:
            ids.append(row[0])
    return ids


def assign_members(cur, project_ids: list[int], student_ids: list[int]) -> None:
    for proj_id in project_ids:
        members = random.sample(student_ids, k=min(3, len(student_ids)))
        for student_id in members:
            cur.execute(
                """
                INSERT INTO project_members (proj_id, student_id, contribution_role)
                VALUES (%s, %s, %s)
                ON CONFLICT (proj_id, student_id) DO NOTHING
                """,
                (proj_id, student_id, random.choice(["Backend", "Frontend", "Research"])),
            )


def assign_faculty_roles(cur, project_ids: list[int], faculty_ids: list[int]) -> None:
    roles = ["Supervisor", "Internal Evaluator", "External Evaluator", "Helper"]
    for proj_id in project_ids:
        selected = random.sample(faculty_ids, k=min(2, len(faculty_ids)))
        for fac_id in selected:
            cur.execute(
                """
                INSERT INTO faculty_project_roles (fac_id, proj_id, role_type)
                VALUES (%s, %s, %s)
                ON CONFLICT (fac_id, proj_id, role_type) DO NOTHING
                """,
                (fac_id, proj_id, random.choice(roles)),
            )


def main() -> None:
    connection = get_connection()
    try:
        with connection:
            with connection.cursor() as cur:
                departments = create_departments(cur)
                categories = create_categories(cur, departments)
                cycles = create_cycles(cur, categories)
                projects = create_projects(cur, cycles)
                faculty = create_faculty(cur, departments)
                students = create_students(cur)

                assign_members(cur, projects, students)
                assign_faculty_roles(cur, projects, faculty)

                print("Fake data loaded successfully")
                print(f"Departments: {len(departments)}")
                print(f"Categories: {len(categories)}")
                print(f"Cycles: {len(cycles)}")
                print(f"Projects: {len(projects)}")
                print(f"Faculty: {len(faculty)}")
                print(f"Students: {len(students)}")
    finally:
        connection.close()


if __name__ == "__main__":
    main()
