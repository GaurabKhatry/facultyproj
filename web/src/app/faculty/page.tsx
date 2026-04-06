"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";

type Department = {
    dept_id: number;
    dept_name: string;
};

const ranks = ["Assistant Professor", "Associate Professor", "Professor"];

export default function FacultyPage() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string>("");

    useEffect(() => {
        const loadDepartments = async () => {
            const response = await fetch("/api/departments");
            const data = await response.json();
            setDepartments(data.departments ?? []);
        };

        loadDepartments().catch(() => {
            setMessage("Could not load departments.");
        });
    }, []);

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setMessage("");

        const formData = new FormData(event.currentTarget);
        const payload = {
            deptId: Number(formData.get("deptId")),
            name: String(formData.get("name")),
            rank: String(formData.get("rank")),
            email: String(formData.get("email")),
        };

        const response = await fetch("/api/faculty", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
            setMessage(data.error ?? "Failed to add faculty member.");
            setLoading(false);
            return;
        }

        setMessage(`Faculty added: ${data.faculty.name}`);
        event.currentTarget.reset();
        setLoading(false);
    };

    return (
        <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Add Faculty</h1>
                <Link href="/" className="underline">
                    Back
                </Link>
            </div>

            <form onSubmit={onSubmit} className="grid gap-3 rounded border p-4">
                <label className="grid gap-1">
                    <span>Name</span>
                    <input name="name" required className="rounded border px-3 py-2" />
                </label>

                <label className="grid gap-1">
                    <span>Rank</span>
                    <select name="rank" required className="rounded border px-3 py-2">
                        <option value="">Select rank</option>
                        {ranks.map((rank) => (
                            <option key={rank} value={rank}>
                                {rank}
                            </option>
                        ))}
                    </select>
                </label>

                <label className="grid gap-1">
                    <span>Email</span>
                    <input
                        type="email"
                        name="email"
                        required
                        className="rounded border px-3 py-2"
                    />
                </label>

                <label className="grid gap-1">
                    <span>Department</span>
                    <select name="deptId" required className="rounded border px-3 py-2">
                        <option value="">Select department</option>
                        {departments.map((dept) => (
                            <option key={dept.dept_id} value={dept.dept_id}>
                                {dept.dept_name}
                            </option>
                        ))}
                    </select>
                </label>

                <button
                    type="submit"
                    disabled={loading}
                    className="rounded border px-3 py-2 font-medium"
                >
                    {loading ? "Saving..." : "Add Faculty"}
                </button>
            </form>

            {message ? <p>{message}</p> : null}
        </main>
    );
}
