import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type FacultyPayload = {
    deptId?: number;
    name?: string;
    rank?: string;
    email?: string;
};

export async function GET() {
    try {
        const result = await db.query(
            "SELECT fac_id, name, email FROM faculty ORDER BY fac_id DESC"
        );
        return NextResponse.json({ faculty: result.rows });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: "Could not fetch faculty." }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as FacultyPayload;
        const { deptId, name, rank, email } = body;

        if (!deptId || !name || !rank || !email) {
            return NextResponse.json(
                { error: "deptId, name, rank, and email are required." },
                { status: 400 }
            );
        }

        const deptCheck = await db.query(
            "SELECT 1 FROM department WHERE dept_id = $1",
            [deptId]
        );

        if (deptCheck.rowCount === 0) {
            return NextResponse.json(
                { error: "Department does not exist." },
                { status: 404 }
            );
        }

        const result = await db.query(
            `INSERT INTO faculty (dept_id, name, rank, email)
       VALUES ($1, $2, $3, $4)
       RETURNING fac_id, dept_id, name, rank, email`,
            [deptId, name.trim(), rank.trim(), email.trim().toLowerCase()]
        );

        return NextResponse.json({ faculty: result.rows[0] }, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not add faculty. Email may already exist." },
            { status: 400 }
        );
    }
}
