import { Pool } from "pg";

const connectionString =
    process.env.DATABASE_URL ??
    "postgresql://dbms_user:dbms_pass@localhost:5432/dbms_proj";

declare global {
    var __dbPool__: Pool | undefined;
}

export const db = global.__dbPool__ ?? new Pool({ connectionString });

if (process.env.NODE_ENV !== "production") {
    global.__dbPool__ = db;
}
