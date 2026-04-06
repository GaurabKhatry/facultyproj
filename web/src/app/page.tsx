import Link from "next/link";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-3xl font-semibold">DBMS Faculty Project Portal</h1>
      <p>Use the links below to manage records.</p>

      <div className="grid gap-3">
        <Link href="/faculty" className="rounded border p-3">
          Add Faculty Member
        </Link>
        <Link href="/students" className="rounded border p-3">
          Add Student
        </Link>
        <Link href="/projects" className="rounded border p-3">
          Add Projects and Project Members
        </Link>
        <Link href="/assignments" className="rounded border p-3">
          Assign Teacher to Project
        </Link>
        <Link href="/projects-overview" className="rounded border p-3">
          Show All Project Details
        </Link>
      </div>
    </main>
  );
}
