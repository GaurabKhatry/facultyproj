import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
    try {
        const result = await db.query(
            `SELECT pc.cycle_id, pc.year, pc.section, pc.credit_value, c.cat_name, d.dept_name
       FROM project_cycle pc
       JOIN category c ON c.cat_id = pc.cat_id
       JOIN department d ON d.dept_id = c.dept_id
       ORDER BY pc.year DESC, pc.section ASC, pc.cycle_id DESC`
        );

        return NextResponse.json({ cycles: result.rows });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not fetch project cycles." },
            { status: 500 }
        );
    }
}
