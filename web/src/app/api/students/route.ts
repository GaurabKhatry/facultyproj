import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type StudentPayload = {
    rollNo?: string;
    name?: string;
    currentYear?: number;
    currentSection?: string;
};

export async function GET() {
    try {
        const result = await db.query(
            "SELECT student_id, roll_no, name FROM student ORDER BY student_id DESC"
        );
        return NextResponse.json({ students: result.rows });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not fetch students." },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as StudentPayload;
        const { rollNo, name, currentYear, currentSection } = body;

        if (!rollNo || !name || !currentYear || !currentSection) {
            return NextResponse.json(
                { error: "rollNo, name, currentYear and currentSection are required." },
                { status: 400 }
            );
        }

        const result = await db.query(
            `INSERT INTO student (roll_no, name, current_year, current_section)
       VALUES ($1, $2, $3, $4)
       RETURNING student_id, roll_no, name, current_year, current_section`,
            [rollNo.trim(), name.trim(), currentYear, currentSection.trim()]
        );

        return NextResponse.json({ student: result.rows[0] }, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not add student. Roll number may already exist." },
            { status: 400 }
        );
    }
}
