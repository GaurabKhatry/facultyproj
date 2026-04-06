"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type FacultyOption = {
    fac_id: number;
    name: string;
    email: string;
};

type ProjectOption = {
    proj_id: number;
    title: string;
};

const roles = [
    "Supervisor",
    "Internal Evaluator",
    "External Evaluator",
    "Helper",
];

export default function AssignmentsPage() {
    const [faculty, setFaculty] = useState<FacultyOption[]>([]);
    const [projects, setProjects] = useState<ProjectOption[]>([]);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            const [facultyResponse, projectResponse] = await Promise.all([
                fetch("/api/faculty"),
                fetch("/api/projects"),
            ]);

            const [facultyData, projectData] = await Promise.all([
                facultyResponse.json(),
                projectResponse.json(),
            ]);

            setFaculty(facultyData.faculty ?? []);
            setProjects(projectData.projects ?? []);
        };

        loadData().catch(() => {
            setMessage("Could not load faculty/projects.");
        });
    }, []);

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        setLoading(true);
        setMessage("");

        try {
            const formData = new FormData(form);
            const payload = {
                facId: Number(formData.get("facId")),
                projId: Number(formData.get("projId")),
                roleType: String(formData.get("roleType")),
            };

            const response = await fetch("/api/assignments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.error ?? "Failed to assign faculty role.");
                return;
            }

            setMessage("Faculty assigned successfully.");
            form.reset();
        } catch {
            setMessage("Failed to assign faculty role.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Assign Teacher to Project</h1>
                <Link href="/" className="underline">
                    Back
                </Link>
            </div>

            <form onSubmit={onSubmit} className="grid gap-3 rounded border p-4">
                <label className="grid gap-1">
                    <span>Teacher</span>
                    <select name="facId" required className="rounded border px-3 py-2">
                        <option value="">Select teacher</option>
                        {faculty.map((item) => (
                            <option key={item.fac_id} value={item.fac_id}>
                                {item.name} ({item.email})
                            </option>
                        ))}
                    </select>
                </label>

                <label className="grid gap-1">
                    <span>Project</span>
                    <select name="projId" required className="rounded border px-3 py-2">
                        <option value="">Select project</option>
                        {projects.map((item) => (
                            <option key={item.proj_id} value={item.proj_id}>
                                {item.proj_id}: {item.title}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="grid gap-1">
                    <span>Role</span>
                    <select name="roleType" required className="rounded border px-3 py-2">
                        <option value="">Select role</option>
                        {roles.map((role) => (
                            <option key={role} value={role}>
                                {role}
                            </option>
                        ))}
                    </select>
                </label>

                <button
                    type="submit"
                    disabled={loading}
                    className="rounded border px-3 py-2 font-medium"
                >
                    {loading ? "Saving..." : "Assign"}
                </button>
            </form>

            {message ? <p>{message}</p> : null}
        </main>
    );
}
