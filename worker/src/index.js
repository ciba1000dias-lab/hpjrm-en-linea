const corsHeaders = {
  "Access-Control-Allow-Origin": "https://memoria-clinica-hpjrm.vercel.app",
  "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Max-Age": "86400",
  "Vary": "Origin"
};

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders, ...extra }
  });
}
function bearer(request) {
  const value = request.headers.get("Authorization") || "";
  return value.startsWith("Bearer ") ? value.slice(7) : "";
}
function safeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}
function uuid() { return crypto.randomUUID(); }

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders });
    if (url.pathname === "/health" && request.method === "GET") {
      try {
        const row = await env.DB.prepare("SELECT config_value FROM app_config WHERE config_key='schema_version'").first();
        return json({ service: "memoria-clinica-hpjrm-api", status: "ok", database: row ? "connected" : "not_initialized", clinical_access: false });
      } catch {
        return json({ service: "memoria-clinica-hpjrm-api", status: "degraded", database: "unavailable", clinical_access: false }, 503);
      }
    }

    if (url.pathname === "/api/admin/professionals" && ["GET", "POST"].includes(request.method)) {
      if (!env.ADMIN_TOKEN || !safeEqual(bearer(request), env.ADMIN_TOKEN)) return json({ error: "admin_auth_required" }, 401);
      if (request.method === "GET") {
        const { results } = await env.DB.prepare("SELECT id, display_name, professional_role, active, created_at FROM professionals ORDER BY display_name").all();
        return json({ professionals: results || [] });
      }
      const body = await request.json().catch(() => null);
      if (!body || typeof body.display_name !== "string" || !body.display_name.trim()) return json({ error: "invalid_display_name" }, 400);
      const id = uuid();
      await env.DB.prepare("INSERT INTO professionals (id, display_name, professional_role, active) VALUES (?, ?, ?, 1)")
        .bind(id, body.display_name.trim(), body.professional_role === "admin" ? "admin" : "clinico").run();
      await env.DB.prepare("INSERT INTO audit_log (id, actor_label, action, entity_type, entity_id, after_json) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(uuid(), "admin", "professional_created", "professional", id, JSON.stringify({ display_name: body.display_name.trim() })).run();
      return json({ id, display_name: body.display_name.trim(), created: true }, 201);
    }

    if (url.pathname.startsWith("/api/")) {
      // Name selection does not verify identity. Clinical endpoints remain closed until
      // institutional authentication and authorization have been approved and configured.
      if (env.CLINICAL_ACCESS_ENABLED !== "true" || !env.CLINICAL_ACCESS_TOKEN || !safeEqual(bearer(request), env.CLINICAL_ACCESS_TOKEN)) {
        return json({ error: "clinical_access_disabled", message: "El acceso clínico permanece cerrado hasta configurar y validar la autenticación institucional." }, 423);
      }
      return json({ error: "endpoint_not_implemented" }, 501);
    }
    return json({ error: "not_found" }, 404);
  }
};
