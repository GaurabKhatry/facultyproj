import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
    try {
        const result = await db.query(
            `SELECT
         p.proj_id,
         p.title,
         p.budget,
         p.description,
         pc.year,
         pc.section,
         pc.credit_value,
         c.cat_name,
         d.dept_name,
         COALESCE(
           array_agg(DISTINCT f.name || ' (' || fpr.role_type || ')')
           FILTER (WHERE f.fac_id IS NOT NULL),
           '{}'::text[]
         ) AS faculty_members,
         COALESCE(
           array_agg(DISTINCT s.name || ' [' || s.roll_no || ']')
           FILTER (WHERE s.student_id IS NOT NULL),
           '{}'::text[]
         ) AS student_members
       FROM project p
       JOIN project_cycle pc ON pc.cycle_id = p.cycle_id
       JOIN category c ON c.cat_id = pc.cat_id
       JOIN department d ON d.dept_id = c.dept_id
       LEFT JOIN faculty_project_roles fpr ON fpr.proj_id = p.proj_id
       LEFT JOIN faculty f ON f.fac_id = fpr.fac_id
       LEFT JOIN project_members pm ON pm.proj_id = p.proj_id
       LEFT JOIN student s ON s.student_id = pm.student_id
       GROUP BY p.proj_id, pc.cycle_id, c.cat_id, d.dept_id
       ORDER BY p.proj_id DESC`
        );

        return NextResponse.json({ projects: result.rows });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: "Could not fetch project overview." },
            { status: 500 }
        );
    }
}
