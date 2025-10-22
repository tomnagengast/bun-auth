import { Database } from "bun:sqlite";

export interface User {
  id: number;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface Session {
  id: string;
  user_id: number;
  expires_at: string;
  created_at: string;
}

export function initializeDatabase(db: Database) {
  // Create users table
  db.run(`
    create table if not exists users (
      id integer primary key autoincrement,
      email text not null unique,
      password_hash text not null,
      created_at text not null default current_timestamp
    )
  `);

  // Create sessions table
  db.run(`
    create table if not exists sessions (
      id text primary key,
      user_id integer not null,
      expires_at text not null,
      created_at text not null default current_timestamp,
      foreign key (user_id) references users (id) on delete cascade
    )
  `);

  // Create index on user_id for faster session lookups
  db.run(`
    create index if not exists idx_sessions_user_id on sessions (user_id)
  `);

  // Create index on expires_at for cleanup queries
  db.run(`
    create index if not exists idx_sessions_expires_at on sessions (expires_at)
  `);
}
