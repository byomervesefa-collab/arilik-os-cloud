const TABLE_SQL = `CREATE TABLE IF NOT EXISTS app_state (
  user_email TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
)`;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
  });
}

function getUserEmail(request) {
  return (request.headers.get("Cf-Access-Authenticated-User-Email") || "").trim().toLowerCase();
}

async function ensureSchema(db) {
  await db.prepare(TABLE_SQL).run();
}

async function hashText(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function handleState(request, env) {
  const email = getUserEmail(request);
  if (!email) return json({ error: "Unauthorized" }, 401);
  if (!env.DB) return json({ error: "D1 binding DB is missing" }, 500);

  await ensureSchema(env.DB);

  if (request.method === "GET") {
    const row = await env.DB.prepare("SELECT data, updated_at FROM app_state WHERE user_email = ?1").bind(email).first();
    if (!row) return json({ exists: false });
    const data = JSON.parse(row.data);
    return json({ exists: true, data, updated_at: row.updated_at, hash: await hashText(row.data) });
  }

  if (request.method === "PUT") {
    let body;
    try { body = await request.json(); } catch { return json({ error: "Invalid JSON" }, 400); }
    if (!body || typeof body.data !== "object" || body.data === null) return json({ error: "data object required" }, 400);
    const serialized = JSON.stringify(body.data);
    if (serialized.length > 1800000) return json({ error: "Data is too large" }, 413);
    const now = new Date().toISOString();
    await env.DB.prepare(
      "INSERT INTO app_state (user_email, data, updated_at) VALUES (?1, ?2, ?3) ON CONFLICT(user_email) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at"
    ).bind(email, serialized, now).run();
    return json({ ok: true, updated_at: now, hash: await hashText(serialized) });
  }

  return json({ error: "Method not allowed" }, 405);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/state") {
      try {
        return await handleState(request, env);
      } catch (error) {
        console.error(error);
        return json({ error: "Server error" }, 500);
      }
    }
    return env.ASSETS.fetch(request);
  }
};
