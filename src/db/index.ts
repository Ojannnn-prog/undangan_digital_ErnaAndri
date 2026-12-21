import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type DbInstance = ReturnType<typeof drizzle<typeof schema>>;

const globalForDb = globalThis as unknown as {
  __neonDb?: DbInstance;
};

export function getDb(): DbInstance {
  if (globalForDb.__neonDb) return globalForDb.__neonDb;
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured in environment variables.");
  }
  const sql = neon(databaseUrl);
  const db = drizzle(sql, { schema });
  if (process.env.NODE_ENV !== "production") {
    globalForDb.__neonDb = db;
  }
  return db;
}
