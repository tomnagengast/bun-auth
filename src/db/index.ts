import { Database } from "bun:sqlite";
import { initializeDatabase } from "./schema";

const dbPath = process.env.DATABASE_PATH || "./data.db";

function createDatabase(): Database {
  const database = new Database(dbPath);
  initializeDatabase(database);
  database.run("pragma foreign_keys = on");
  return database;
}

export const db = createDatabase();
export default db;
