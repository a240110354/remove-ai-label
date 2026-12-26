// The site's own API surface (.shipsite/plan/backend-contract.md).
//
// This launch is free first: Google sign-in, the payment keys and the owner's
// domain are all deferred (lib/site-config.json freeFirstLaunch), so
//   /api/history        answers 501 {"error":"auth_not_set_up"} until sign-in
//                       turns on, and writes nothing;
//   /api/pay/plan       answers the tiers with the exact numbers the pricing
//                       page states, paid tiers flagged not available;
//   /api/pay/status     reports the payment binding honestly (none yet);
//   /api/pay/checkout   answers 503 payment_not_connected — nothing on the
//                       site offers checkout while sales are paused;
//   /api/pay/webhook    never writes without a verifiable signature; with no
//                       key bound every submission is unverifiable, so 400.
// The signed-in paths below run only once env.GOOGLE_CLIENT_ID/SECRET and DB
// are bound; the kit (lib/shipsite-auth.mjs) owns /api/auth/* and the
// shipsite_sessions table they read.

const TIERS = [
  { tier: "free", filesPerMonth: 60, historyMonths: 0, priceMonthlyUsd: 0, priceYearlyUsd: 0, available: true },
  { tier: "pro", filesPerMonth: 500, historyMonths: 12, priceMonthlyUsd: 4.99, priceYearlyUsd: 49, available: false },
  { tier: "studio", filesPerMonth: 3000, historyMonths: 36, priceMonthlyUsd: 9.99, priceYearlyUsd: 99, available: false },
];

function json(body, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

function authSetUp(env) {
  return Boolean(env.DB && env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

// Same hashing and lookup the kit uses for shipsite_sessions.
async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function readSession(request, env) {
  const entry = (request.headers.get("cookie") || "").split(/;\s*/).find((c) => c.startsWith("shipsite_session="));
  if (!entry) return null;
  const token = decodeURIComponent(entry.slice("shipsite_session=".length));
  if (!token) return null;
  const row = await env.DB.prepare("SELECT id, user_sub, user_email, expires_at FROM shipsite_sessions WHERE token_hash=? LIMIT 1")
    .bind(await sha256Hex(token)).first();
  if (!row || new Date(row.expires_at).getTime() <= Date.now()) return null;
  return row;
}

const hits = new Map();
function limited(key, max, windowMs = 60000) {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}

const HISTORY_COLUMNS = "id, created_at, file_name, mime_type, size_bytes, blocks_found, blocks_removed, blocks_left, plan_tier";

function asRecord(row) {
  return {
    id: row.id,
    created_at: row.created_at,
    file_name: row.file_name,
    mime_type: row.mime_type,
    size_bytes: row.size_bytes,
    blocks_found: JSON.parse(row.blocks_found || "[]"),
    blocks_removed: JSON.parse(row.blocks_removed || "[]"),
    blocks_left: row.blocks_left,
    plan_tier: row.plan_tier,
  };
}

async function history(request, env) {
  if (!authSetUp(env)) return json({ error: "auth_not_set_up" }, 501);
  const session = await readSession(request, env).catch(() => null);
  if (!session) return json({ error: "signin_required" }, 401);
  // backend-contract.md: 60/min per session for reads, 600/hour per session for writes.
  const writing = request.method === "POST";
  if (limited(`${session.user_sub}:${writing ? "write" : "read"}`, writing ? 600 : 60, writing ? 3600000 : 60000)) {
    return json({ error: "rate_limited" }, 429);
  }
  const planRow = await env.DB.prepare("SELECT plan FROM pay_plans WHERE user_sub=? LIMIT 1").bind(session.user_sub).first().catch(() => null);
  const plan = planRow?.plan ?? "free";
  const tier = TIERS.find((t) => t.tier === plan) ?? TIERS[0];
  if (tier.historyMonths === 0) return json({ error: "history_not_in_plan" }, 403);

  if (request.method === "GET") {
    const url = new URL(request.url);
    const wanted = Number(url.searchParams.get("limit") ?? 50);
    const limit = Number.isFinite(wanted) ? Math.min(200, Math.max(1, Math.round(wanted))) : 50;
    const cursor = url.searchParams.get("cursor");
    const statement = cursor
      ? env.DB.prepare(`SELECT ${HISTORY_COLUMNS} FROM cleaning_history WHERE user_id=? AND created_at < ? ORDER BY created_at DESC, id DESC LIMIT ?`).bind(session.user_sub, cursor, limit + 1)
      : env.DB.prepare(`SELECT ${HISTORY_COLUMNS} FROM cleaning_history WHERE user_id=? ORDER BY created_at DESC, id DESC LIMIT ?`).bind(session.user_sub, limit + 1);
    const rows = await statement.all().catch(() => ({ results: [] }));
    const found = rows.results ?? [];
    const more = found.length > limit;
    const page = more ? found.slice(0, limit) : found;
    return json({
      records: page.map(asRecord),
      next_cursor: more && page.length ? page[page.length - 1].created_at : null,
      retention_months: tier.historyMonths,
    });
  }

  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const body = await request.json().catch(() => null);
  const kinds = (v) => Array.isArray(v) && v.every((s) => typeof s === "string");
  const valid = Boolean(body)
    && typeof body.file_name === "string" && body.file_name.length > 0 && body.file_name.length <= 200
    && typeof body.mime_type === "string" && body.mime_type.length > 0 && body.mime_type.length <= 80
    && Number.isFinite(body.size_bytes) && body.size_bytes >= 0 && body.size_bytes <= 2147483647
    && kinds(body.blocks_found) && kinds(body.blocks_removed)
    && body.blocks_removed.length <= body.blocks_found.length
    && Number.isFinite(body.blocks_left) && body.blocks_left >= 0
    && body.blocks_removed.length + body.blocks_left === body.blocks_found.length;
  if (!valid) return json({ error: "invalid_record" }, 400);
  if (body.size_bytes > 1000000000 || body.blocks_found.length > 500) return json({ error: "record_too_large" }, 413);
  const id = crypto.randomUUID();
  const created_at = new Date().toISOString();
  await env.DB.prepare("INSERT INTO cleaning_history (id, user_id, created_at, file_name, mime_type, size_bytes, blocks_found, blocks_removed, blocks_left, plan_tier) VALUES (?,?,?,?,?,?,?,?,?,?)")
    .bind(id, session.user_sub, created_at, body.file_name, body.mime_type, Math.round(body.size_bytes),
      JSON.stringify(body.blocks_found), JSON.stringify(body.blocks_removed), Math.round(body.blocks_left), plan)
    .run();
  return json({ record: { id, created_at, retention_months: tier.historyMonths } }, 201);
}

async function payStatus(env) {
  const live = Boolean(env.PAYMENT_PRIVATE_KEY);
  const test = Boolean(env.PAYMENT_TEST_PRIVATE_KEY);
  return json({
    ok: true,
    ready: false,
    keysBound: live || test,
    mode: live ? "live" : test ? "test" : "setup",
    project: env.SHIPSITE_PROJECT_ID ?? null,
    products: {},
  });
}

async function siteApi(request, env) {
  const path = new URL(request.url).pathname;
  if (path === "/api/history") return history(request, env);
  if (path === "/api/pay/plan") return json({ ok: true, publicSalesAllowed: false, plans: TIERS });
  if (path === "/api/pay/status") return payStatus(env);
  if (path === "/api/pay/checkout") {
    const bound = Boolean(env.PAYMENT_PRIVATE_KEY || env.PAYMENT_TEST_PRIVATE_KEY);
    return json({ error: bound ? "sales_paused" : "payment_not_connected" }, 503);
  }
  if (path === "/api/pay/webhook") return json({ error: "invalid_signature" }, 400);
  return null;
}

export default siteApi;
