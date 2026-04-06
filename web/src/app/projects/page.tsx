"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type ProjectCycle = {
    cycle_id: number;
    year: number;
    section: string;
    credit_value: number;
    cat_name: string;
    dept_name: string;
};

type ProjectOption = {
    proj_id: number;
    title: string;
};

type StudentOption = {
    student_id: number;
    name: string;
    roll_no: string;
};

export default function ProjectsPage() {
    const [cycles, setCycles] = useState<ProjectCycle[]>([]);
    const [projects, setProjects] = useState<ProjectOption[]>([]);
    const [students, setStudents] = useState<StudentOption[]>([]);
    const [message, setMessage] = useState("");
    const [loadingProject, setLoadingProject] = useState(false);
    const [loadingMember, setLoadingMember] = useState(false);

    const fetchOptions = async () => {
        const [cyclesResponse, projectsResponse, studentsResponse] = await Promise.all([
            fetch("/api/project-cycles"),
            fetch("/api/projects"),
            fetch("/api/students"),
        ]);

        const [cyclesData, projectsData, studentsData] = await Promise.all([
            cyclesResponse.json(),
            projectsResponse.json(),
            studentsResponse.json(),
        ]);

        return {
            cycles: cyclesData.cycles ?? [],
            projects: projectsData.projects ?? [],
            students: studentsData.students ?? [],
        };
    };

    const applyOptions = (data: {
        cycles: ProjectCycle[];
        projects: ProjectOption[];
        students: StudentOption[];
    }) => {
        setCycles(data.cycles);
        setProjects(data.projects);
        setStudents(data.students);
    };

    useEffect(() => {
        let active = true;

        const run = async () => {
            try {
                const data = await fetchOptions();
                if (!active) {
                    return;
                }
                applyOptions(data);
            } catch {
                if (active) {
                    setMessage("Could not load project options.");
                }
            }
        };

        void run();

        return () => {
            active = false;
        };
    }, []);

    const onProjectSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        setLoadingProject(true);
        setMessage("");

        try {
            const formData = new FormData(form);
            const payload = {
                cycleId: Number(formData.get("cycleId")),
                title: String(formData.get("title")),
                budget: formData.get("budget") ? Number(formData.get("budget")) : null,
                description: String(formData.get("description") || ""),
            };

            const response = await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.error ?? "Failed to add project.");
                return;
            }

            setMessage(`Project added: ${data.project.title}`);
            form.reset();
            const optionsData = await fetchOptions();
            applyOptions(optionsData);
        } catch {
            setMessage("Failed to add project.");
        } finally {
            setLoadingProject(false);
        }
    };

    const onMemberSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = event.currentTarget;
        setLoadingMember(true);
        setMessage("");

        try {
            const formData = new FormData(form);
            const payload = {
                projId: Number(formData.get("projId")),
                studentId: Number(formData.get("studentId")),
                contributionRole: String(formData.get("contributionRole") || ""),
            };

            const response = await fetch("/api/project-members", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.error ?? "Failed to add student to project.");
                return;
            }

            setMessage("Student added to project.");
            form.reset();
        } catch {
            setMessage("Failed to add student to project.");
        } finally {
            setLoadingMember(false);
        }
    };

    return (
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Projects Portal</h1>
                <Link href="/" className="underline">
                    Back
                </Link>
            </div>

            <form onSubmit={onProjectSubmit} className="grid gap-3 rounded border p-4">
                <h2 className="text-xl font-medium">Add Project</h2>
                <label className="grid gap-1">
                    <span>Project Cycle</span>
                    <select name="cycleId" required className="rounded border px-3 py-2">
                        <option value="">Select cycle</option>
                        {cycles.map((cycle) => (
                            <option key={cycle.cycle_id} value={cycle.cycle_id}>
                                {cycle.dept_name} / {cycle.cat_name} / {cycle.year} / {cycle.section} / {cycle.credit_value} credits
                            </option>
                        ))}
                    </select>
                </label>

                <label className="grid gap-1">
                    <span>Title</span>
                    <input name="title" required className="rounded border px-3 py-2" />
                </label>

                <label className="grid gap-1">
                    <span>Budget</span>
                    <input type="number" step="0.01" name="budget" className="rounded border px-3 py-2" />
                </label>

                <label className="grid gap-1">
                    <span>Description</span>
                    <textarea name="description" rows={3} className="rounded border px-3 py-2" />
                </label>

                <button
                    type="submit"
                    disabled={loadingProject}
                    className="rounded border px-3 py-2 font-medium"
                >
                    {loadingProject ? "Saving..." : "Add Project"}
                </button>
            </form>

            <form onSubmit={onMemberSubmit} className="grid gap-3 rounded border p-4">
                <h2 className="text-xl font-medium">Add Student to Project</h2>

                <label className="grid gap-1">
                    <span>Project</span>
                    <select name="projId" required className="rounded border px-3 py-2">
                        <option value="">Select project</option>
                        {projects.map((project) => (
                            <option key={project.proj_id} value={project.proj_id}>
                                {project.proj_id}: {project.title}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="grid gap-1">
                    <span>Student</span>
                    <select name="studentId" required className="rounded border px-3 py-2">
                        <option value="">Select student</option>
                        {students.map((student) => (
                            <option key={student.student_id} value={student.student_id}>
                                {student.name} ({student.roll_no})
                            </option>
                        ))}
                    </select>
                </label>

                <label className="grid gap-1">
                    <span>Contribution Role (optional)</span>
                    <input name="contributionRole" className="rounded border px-3 py-2" />
                </label>

                <button
                    type="submit"
                    disabled={loadingMember}
                    className="rounded border px-3 py-2 font-medium"
                >
                    {loadingMember ? "Saving..." : "Add Student to Project"}
                </button>
            </form>

            {message ? <p>{message}</p> : null}
        </main>
    );
}
