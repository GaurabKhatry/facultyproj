import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type ProjectPayload = {
    cycleId?: number;
    title?: string;
    budget?: number | null;
    description?: string | null;
};

export async function GET() {
    try {
        const result = await db.query(
            "SELECT proj_id, title FROM project ORDER BY proj_id DESC"
        );
        return NextResponse.json({ projects: result.rows });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not fetch projects." },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as ProjectPayload;
        const { cycleId, title, budget, description } = body;

        if (!cycleId || !title) {
            return NextResponse.json(
                { error: "cycleId and title are required." },
                { status: 400 }
            );
        }

        const cycleCheck = await db.query(
            "SELECT 1 FROM project_cycle WHERE cycle_id = $1",
            [cycleId]
        );

        if (cycleCheck.rowCount === 0) {
            return NextResponse.json(
                { error: "Project cycle does not exist." },
                { status: 404 }
            );
        }

        const result = await db.query(
            `INSERT INTO project (cycle_id, title, budget, description)
             VALUES ($1, $2, $3, $4)
             RETURNING proj_id, cycle_id, title, budget, description`,
            [cycleId, title.trim(), budget ?? null, description?.trim() || null]
        );

        return NextResponse.json({ project: result.rows[0] }, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not add project." },
            { status: 400 }
        );
    }
}
