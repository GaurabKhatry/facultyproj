import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type AssignmentPayload = {
    facId?: number;
    projId?: number;
    roleType?: "Supervisor" | "Internal Evaluator" | "External Evaluator" | "Helper";
};

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as AssignmentPayload;
        const { facId, projId, roleType } = body;

        if (!facId || !projId || !roleType) {
            return NextResponse.json(
                { error: "facId, projId and roleType are required." },
                { status: 400 }
            );
        }

        const [facultyCheck, projectCheck] = await Promise.all([
            db.query("SELECT 1 FROM faculty WHERE fac_id = $1", [facId]),
            db.query("SELECT 1 FROM project WHERE proj_id = $1", [projId]),
        ]);

        if (facultyCheck.rowCount === 0) {
            return NextResponse.json(
                { error: "Teacher (faculty) does not exist." },
                { status: 404 }
            );
        }

        if (projectCheck.rowCount === 0) {
            return NextResponse.json(
                { error: "Project does not exist." },
                { status: 404 }
            );
        }

        const result = await db.query(
            `INSERT INTO faculty_project_roles (fac_id, proj_id, role_type)
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING
       RETURNING fac_id, proj_id, role_type`,
            [facId, projId, roleType]
        );

        if (result.rowCount === 0) {
            return NextResponse.json(
                { error: "This faculty role is already assigned to the project." },
                { status: 409 }
            );
        }

        return NextResponse.json({ assignment: result.rows[0] }, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not assign faculty to project." },
            { status: 400 }
        );
    }
}
