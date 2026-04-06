"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";

export default function StudentsPage() {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setMessage("");

        const formData = new FormData(event.currentTarget);
        const payload = {
            rollNo: String(formData.get("rollNo")),
            name: String(formData.get("name")),
            currentYear: Number(formData.get("currentYear")),
            currentSection: String(formData.get("currentSection")),
        };

        const response = await fetch("/api/students", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
            setMessage(data.error ?? "Failed to add student.");
            setLoading(false);
            return;
        }

        setMessage(`Student added: ${data.student.name}`);
        event.currentTarget.reset();
        setLoading(false);
    };

    return (
        <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Add Student</h1>
                <Link href="/" className="underline">
                    Back
                </Link>
            </div>

            <form onSubmit={onSubmit} className="grid gap-3 rounded border p-4">
                <label className="grid gap-1">
                    <span>Roll Number</span>
                    <input name="rollNo" required className="rounded border px-3 py-2" />
                </label>

                <label className="grid gap-1">
                    <span>Name</span>
                    <input name="name" required className="rounded border px-3 py-2" />
                </label>

                <label className="grid gap-1">
                    <span>Current Year</span>
                    <input
                        type="number"
                        min={1}
                        max={4}
                        name="currentYear"
                        required
                        className="rounded border px-3 py-2"
                    />
                </label>

                <label className="grid gap-1">
                    <span>Current Section</span>
                    <input
                        name="currentSection"
                        required
                        className="rounded border px-3 py-2"
                    />
                </label>

                <button
                    type="submit"
                    disabled={loading}
                    className="rounded border px-3 py-2 font-medium"
                >
                    {loading ? "Saving..." : "Add Student"}
                </button>
            </form>

            {message ? <p>{message}</p> : null}
        </main>
    );
}
