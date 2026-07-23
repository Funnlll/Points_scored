import { Pool } from "pg";

if (!process.env.DATABASE_URL) throw new Error("缺少 DATABASE_URL");
const pool=new Pool({connectionString:process.env.DATABASE_URL,connectionTimeoutMillis:10000});
await pool.query(`CREATE TABLE IF NOT EXISTS practice_tasks(
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  video_key TEXT NOT NULL,
  title TEXT NOT NULL,
  game TEXT NOT NULL,
  tag TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('待实践','做到了','没做到','这局不适合')),
  saved_at BIGINT NOT NULL,
  task_data JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS practice_tasks_device_saved_idx ON practice_tasks(device_id,saved_at DESC);`);
await pool.query(`CREATE TABLE IF NOT EXISTS app_users(id TEXT PRIMARY KEY,phone TEXT UNIQUE,password_hash TEXT,nickname TEXT NOT NULL,avatar TEXT,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS phone TEXT UNIQUE;
ALTER TABLE app_users ADD COLUMN IF NOT EXISTS password_hash TEXT;
ALTER TABLE app_users DROP COLUMN IF EXISTS douyin_open_id;
ALTER TABLE app_users DROP COLUMN IF EXISTS douyin_union_id;
CREATE TABLE IF NOT EXISTS auth_sessions(token_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,expires_at TIMESTAMPTZ NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW());
ALTER TABLE practice_tasks ADD COLUMN IF NOT EXISTS user_id TEXT REFERENCES app_users(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS practice_tasks_user_saved_idx ON practice_tasks(user_id,saved_at DESC);
CREATE INDEX IF NOT EXISTS auth_sessions_user_idx ON auth_sessions(user_id);`);
console.log("practice_tasks migration complete");
await pool.end();
