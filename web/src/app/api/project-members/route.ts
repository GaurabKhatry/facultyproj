import { NextResponse } from "next/server";
import { db } from "@/lib/db";

type ProjectMemberPayload = {
    projId?: number;
    studentId?: number;
    contributionRole?: string;
};

export async function POST(request: Request) {
    try {
        const body = (await request.json()) as ProjectMemberPayload;
        const { projId, studentId, contributionRole } = body;

        if (!projId || !studentId) {
            return NextResponse.json(
                { error: "projId and studentId are required." },
                { status: 400 }
            );
        }

        const [projectCheck, studentCheck] = await Promise.all([
            db.query("SELECT 1 FROM project WHERE proj_id = $1", [projId]),
            db.query("SELECT 1 FROM student WHERE student_id = $1", [studentId]),
        ]);

        if (projectCheck.rowCount === 0) {
            return NextResponse.json(
                { error: "Project does not exist." },
                { status: 404 }
            );
        }

        if (studentCheck.rowCount === 0) {
            return NextResponse.json(
                { error: "Student does not exist." },
                { status: 404 }
            );
        }

        const result = await db.query(
            `INSERT INTO project_members (proj_id, student_id, contribution_role)
       VALUES ($1, $2, $3)
       ON CONFLICT DO NOTHING
       RETURNING proj_id, student_id, contribution_role`,
            [projId, studentId, contributionRole?.trim() || null]
        );

        if (result.rowCount === 0) {
            return NextResponse.json(
                { error: "Student is already assigned to this project." },
                { status: 409 }
            );
        }

        return NextResponse.json({ projectMember: result.rows[0] }, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not add student to project." },
            { status: 400 }
        );
    }
}
