import { neon } from "@neondatabase/serverless";
export const sql = neon(process.env.DATABASE_URL);
export async function init() {
  await sql`create table if not exists entries(id serial primary key, owner text not null, owner_key text unique not null,
    team text not null, tags text[] not null, paid boolean default false, created timestamptz default now())`;
  await sql`create table if not exists player_points(tag text, round int, pts numeric, primary key(tag, round))`;
  await sql`alter table player_points add column if not exists stats jsonb`;
}
export async function init2() {
  await init();
  await sql`create table if not exists games(round int, winner text, loser text, primary key(round, winner))`;
  await sql`create table if not exists meta(k text primary key, v text)`;
}
export async function init3() {
  await init2();
  await sql`create table if not exists pool(tag text primary key, name text, pos text, team text)`;
  await sql`create table if not exists seeds(team text primary key, seed int)`;
}
