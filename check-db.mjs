import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import fs from "node:fs";
const db = new PGlite();
const a = "11111111-1111-4111-8111-111111111111",
  b = "22222222-2222-4222-8222-222222222222";
await db.exec(
  `create role authenticated;create role anon;create schema auth;create table auth.users(id uuid primary key);insert into auth.users values ('${a}'),('${b}');create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.actor')::uuid $$;grant usage on schema auth to authenticated;`,
);
await db.exec(fs.readFileSync("supabase/migrations/001_academy.sql", "utf8"));
await db.exec(fs.readFileSync("supabase/migrations/002_records.sql", "utf8"));
const tables = (
  await db.query(
    "select tablename from pg_tables where schemaname='public' and rowsecurity",
  )
).rows;
assert.equal(tables.length, 17);
await db.exec("set role authenticated");
for (const { tablename: t } of tables) {
  await db.exec(
    `set test.actor='${a}'; insert into ${t}(user_id,item,payload) values ('${a}','test','{}');set test.actor='${b}'`,
  );
  assert.equal((await db.query("select * from " + t)).rows.length, 0);
  assert.equal(
    (await db.query("update " + t + " set version=2 returning id")).rows.length,
    0,
  );
  assert.equal(
    (await db.query("delete from " + t + " returning id")).rows.length,
    0,
  );
  await assert.rejects(
    db.query(
      `insert into ${t}(user_id,item,payload) values ('${a}','other','{}')`,
    ),
    /row-level security/,
  );
  await db.exec(`set test.actor='${a}'`);
  assert.equal((await db.query("select * from " + t)).rows.length, 1);
}

const sync = async (rev = null, changes = {}) =>
  (
    await db.query("select public.academy_sync($1,$2) as result", [
      rev,
      JSON.stringify(changes),
    ])
  ).rows[0].result;
await db.query(
  "insert into public.learning_progress(user_id,item,payload,version) values ($1,'academy',$2,1)",
  [a, JSON.stringify({ note1_0: "old" })],
);
assert.deepEqual(await sync(), { version: 2, payload: { note1_0: "old" } });
assert.deepEqual(await sync(2, { note1_0: "edited", star1: "yes" }), {
  version: 3,
  payload: { note1_0: "edited", star1: "yes" },
});
await assert.rejects(sync(2, { note1_0: "stale" }), /version changed/);
assert.deepEqual((await sync(3, { star1: null })).payload, {
  note1_0: "edited",
});
await db.exec("set test.actor='" + b + "'");
assert.deepEqual(await sync(), { version: 0, payload: {} });
await sync(0, { note1_0: "private" });
await db.exec("set test.actor='" + a + "'");
assert.deepEqual((await sync()).payload, { note1_0: "edited" });
await db.exec("select public.delete_self();reset role");
assert.deepEqual((await db.query("select id from auth.users")).rows, [
  { id: b },
]);
await db.close();
console.log(
  "17 tables passed 2-identity RLS checks and self deletion in embedded PostgreSQL",
);
