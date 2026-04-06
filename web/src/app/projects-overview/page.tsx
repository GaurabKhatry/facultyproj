"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ProjectOverview = {
    proj_id: number;
    title: string;
    budget: string | null;
    description: string | null;
    year: number;
    section: string;
    credit_value: number;
    cat_name: string;
    dept_name: string;
    faculty_members: string[];
    student_members: string[];
};

export default function ProjectsOverviewPage() {
    const [projects, setProjects] = useState<ProjectOverview[]>([]);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const loadProjects = async () => {
            const response = await fetch("/api/projects/details");
            const data = await response.json();

            if (!response.ok) {
                setMessage(data.error ?? "Could not load projects.");
                return;
            }

            setProjects(data.projects ?? []);
        };

        loadProjects().catch(() => {
            setMessage("Could not load projects.");
        });
    }, []);

    return (
        <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Projects Overview</h1>
                <Link href="/" className="underline">
                    Back
                </Link>
            </div>

            {message ? <p>{message}</p> : null}

            <div className="grid gap-4">
                {projects.map((project) => (
                    <article key={project.proj_id} className="rounded border p-4">
                        <h2 className="text-xl font-medium">
                            {project.proj_id}: {project.title}
                        </h2>
                        <p>
                            {project.dept_name} / {project.cat_name} / {project.year} / Section {project.section} / {project.credit_value} credits
                        </p>
                        <p>Budget: {project.budget ?? "N/A"}</p>
                        <p>Description: {project.description ?? "N/A"}</p>
                        <p>
                            Faculty: {project.faculty_members.length > 0 ? project.faculty_members.join(", ") : "None"}
                        </p>
                        <p>
                            Students: {project.student_members.length > 0 ? project.student_members.join(", ") : "None"}
                        </p>
                    </article>
                ))}
            </div>
        </main>
    );
}
