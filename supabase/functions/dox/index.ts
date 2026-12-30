// Public, cookie-free API. The browser never receives database credentials.
type Payload = Record<string, unknown>;
type Query = (data: Payload) => Promise<Payload>;
const article = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const token = /^[0-9a-f]{64}$/;
const kinds = new Set(["like", "clap", "idea", "think"]);
const actions = new Set(["visit", "exclude", "get", "react", "comment", "remove"]);

async function digest(value: string) {
  const bytes = new TextEncoder().encode(value);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(hash, n => n.toString(16).padStart(2, "0")).join("");
}

async function readBody(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(10000);
  let size = 0;
  while (true) {
    const chunk = await reader.read();
    if (chunk.done) break;
    if (size + chunk.value.length > bytes.length) {
      await reader.cancel();
      return null;
    }
    bytes.set(chunk.value, size);
    size += chunk.value.length;
  }
  return JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(bytes.subarray(0, size)));
}

export function createHandler(origin: string, query: Query) {
  return async (req: Request) => {
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Headers": "content-type",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Max-Age": "3600",
      "Vary": "Origin",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    };
    const reply = (body: Payload, status = 200) => Response.json(body, {headers, status});
    const invalid = () => reply({error: "invalid"}, 400);
    if (req.headers.get("origin") !== origin) return reply({error:"origin"}, 403);
    if (req.method === "OPTIONS") return new Response(null, {status:204, headers});
    if (req.method !== "POST") return reply({error:"method"}, 405);
    if (req.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return invalid();
    const body = await readBody(req).catch(() => null);
    if (!body || !actions.has(body.action)) return invalid();
    const { action, slug = "", actor, visitor, kind, active, id, before } = body;
    if (typeof slug !== "string" || slug.length > 96 || (slug && !article.test(slug))) return invalid();
    const data: Payload = {action, slug};
    if (actor != null) {
      if (!slug || typeof actor !== "string" || !token.test(actor)) return invalid();
      data.actor = await digest("post/" + slug + "/" + actor);
    }
    if (action === "visit" || action === "exclude") {
      if (typeof visitor !== "string" || !token.test(visitor)) return invalid();
      data.visitor = await digest("day/" + visitor);
    }
    if (action === "get" && before != null) {
      if (!slug || typeof before !== "string" || !/^[1-9][0-9]{0,17}$/.test(before)) return invalid();
      data.before = before;
    }
    if (action === "react" || action === "comment" || action === "remove") {
      if (!slug || !data.actor) return invalid();
      if (action === "react") {
        if (!kinds.has(kind) || typeof active !== "boolean") return invalid();
        data.kind = kind;
        data.active = active;
      } else if (action === "comment") {
        if (body.website || typeof body.message !== "string" || typeof body.name !== "string") return invalid();
        const name = body.name.trim();
        const message = body.message.trim().replace(/\r\n?/g, "\n");
        if (!message || message.length > 1500 || name.length > 24 ||
            /[\u0000-\u001f\u007f]/.test(name) ||
            /[\u0000-\u0008\u000b-\u001f\u007f]/.test(message)) return invalid();
        data.name = name;
        data.message = message;
      } else {
        if (typeof id !== "string" || !/^[1-9][0-9]{0,17}$/.test(id)) return invalid();
        data.id = id;
      }
    }
    try {
      const result = await query(data);
      if (result.error) {
        const status = result.error === "slow_down" ? 429 : result.error === "not_owner" ? 403 : 400;
        return reply({error:result.error}, status);
      }
      return reply(result);
    } catch {
      return reply({error:"unavailable"}, 503);
    }
  };
}

if (typeof Deno !== "undefined") {
  const url = Deno.env.get("SUPABASE_URL");
  const keys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
  const key = keys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) throw new Error("Server configuration missing");
  const headers = new Headers({"Content-Type":"application/json", "apikey": key});
  if (!key.startsWith("sb_secret_")) headers.set("Authorization", "Bearer " + key);
  Deno.serve(createHandler("https://arcstone09.github.io", async payload => {
    const response = await fetch(url + "/rest/v1/rpc/dox_feedback", {
      method: "POST", headers, body: JSON.stringify({payload}), signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Query failed");
    return response.json();
  }));
}
