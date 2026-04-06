import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
    try {
        const result = await db.query(
            "SELECT dept_id, dept_name FROM department ORDER BY dept_name"
        );
        return NextResponse.json({ departments: result.rows });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not fetch departments." },
            { status: 500 }
        );
    }
}
