import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { html } from "hono/html";
import pg from "pg";

// Hostcamp gives the app its port in PORT, and DATABASE_URL when the
// project has a database. Both work the same on your own machine.
const port = Number(process.env.PORT ?? 3000);
const db = process.env.DATABASE_URL ? new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 5 }) : null;

if (db) {
  await db.query(`create table if not exists visits (id bigserial primary key, at timestamptz not null default now())`);
}

const app = new Hono();

app.get("/", async (c) => {
  let visits = null;
  if (db) {
    await db.query("insert into visits default values");
    visits = (await db.query("select count(*)::int as n from visits")).rows[0].n;
  }
  return c.html(html`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Hello from Hostcamp</title><style>${STYLE}</style></head>
<body><main>
  <span class="mark">Node.js</span>
  <h1>It works.</h1>
  <p>A small Node.js app with <a href="https://hono.dev">Hono</a>, running on its own server in the EU.</p>
  <ul>
    <li>Database: ${db ? html`connected, ${visits} visits so far` : html`not set up (turn it on in the project's <b>Database</b> tab)`}</li>
    <li>File storage: ${process.env.S3_ENDPOINT ? "connected" : "not set up (the project's Files tab)"}</li>
    <li>Health check: <a href="/health"><code>/health</code></a></li>
  </ul>
</main></body></html>`);
});

// Hostcamp checks that the app answers before it switches traffic to a new version.
app.get("/health", async (c) => {
  if (db) await db.query("select 1");
  return c.json({ ok: true });
});

// A scheduled job (the project's Jobs tab, kind "address") calls this with
// the project's CRON_SECRET; nobody else can.
app.post("/api/cron/cleanup", async (c) => {
  if (!process.env.CRON_SECRET || c.req.header("authorization") !== `Bearer ${process.env.CRON_SECRET}`) {
    return c.json({ error: "unauthorized" }, 401);
  }
  const removed = db ? (await db.query("delete from visits where at < now() - interval '30 days'")).rowCount : 0;
  return c.json({ removed });
});

const STYLE = `*{box-sizing:border-box}body{margin:0;font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;background:#f4f2ee;color:#111;display:grid;min-height:100vh;place-items:center;padding:24px}main{max-width:640px;width:100%;background:#fff;border:1px solid #e3e0da;padding:32px}.mark{display:inline-block;background:#ffe600;padding:2px 8px;font:600 12px/1.6 ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}h1{font-size:28px;margin:16px 0 8px}p{line-height:1.6;color:#444}code{font-family:ui-monospace,monospace;background:#f4f2ee;padding:1px 5px}ul{padding-left:20px;line-height:1.8;color:#444}a{color:#111}`;

serve({ fetch: app.fetch, port }, () => console.log(`listening on :${port}`));
