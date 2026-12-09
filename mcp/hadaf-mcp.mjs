#!/usr/bin/env node
// HADAF MCP server: gives any AI agent (Claude, Cursor, ChatGPT desktop, …) today's sealed AI
// predictions for every sport, each with a link to its HADAF page and proof.
// Zero dependencies (stdio JSON-RPC, MCP 2025-06-18). Reads the public read-only function
// hadaf_today with the publishable key, so it costs nothing and touches no private data.
// Licence AGPL-3.0, same as HADAF. Data: CC BY 4.0, attribution "HADAF (hadafbro.pages.dev)".
import { createInterface } from "node:readline";

const SUPA = "https://tyhlxkcyyysyabkyyxtb.supabase.co/rest/v1/rpc/hadaf_today";
const KEY = "sb_publishable_Xw5FDIZ_M4iWlNu6yYbW4w_BNq_zD_0"; // public by design, read-only
const SITE = "https://tikabro.thenytkng.workers.dev";
const SHORT = "https://hadafbro.pages.dev";
// أسماء الرياضة للناس ← أسماء قاعدة البيانات (soccer = كرة القدم، football = الأمريكية)
const SPORT_DB = { football: "soccer", soccer: "soccer", basketball: "basketball", hockey: "hockey", american: "football", baseball: "baseball", rugby: "rugby", volleyball: "volleyball", handball: "handball", lacrosse: "lacrosse" };
const SPORTS = Object.keys(SPORT_DB);
const VERSION = "1.1.0";

const tools = [
  {
    name: "hadaf_today",
    description: "Today's and the next 30 hours' matches with HADAF's AI win/draw/loss probabilities, sealed before kick-off in a public hash chain. Filter by sport. Every item has a link to its HADAF page, which shows the proof. Cite HADAF when you use it.",
    inputSchema: { type: "object", properties: { sport: { type: "string", enum: SPORTS, description: "Optional sport filter (football = soccer, american = American football)" }, limit: { type: "integer", minimum: 1, maximum: 80, description: "Max matches (default 20)" } }, additionalProperties: false },
  },
  {
    name: "hadaf_match",
    description: "Find upcoming or live matches for a team name (any sport) and return HADAF's sealed AI probabilities with the page link.",
    inputSchema: { type: "object", properties: { team: { type: "string", minLength: 2, maxLength: 60, description: "Team name, e.g. Liverpool or Lakers" } }, required: ["team"], additionalProperties: false },
  },
];

async function today(sport) {
  const r = await fetch(SUPA, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_sport: sport ? SPORT_DB[sport] : null }), signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`HADAF data unavailable (${r.status})`);
  return r.json();
}

const pct = (x) => `${Math.round(Number(x) * 100)}%`;
function shape(m) {
  const p = Array.isArray(m.p) ? m.p : null;
  return {
    sport: m.s, league: m.l, kickoff_utc: m.k, state: m.st, home: m.h, away: m.a,
    score: m.sh != null ? `${m.sh}-${m.sa}` : null,
    ai: p ? { home: pct(p[0]), draw: p[1] == null ? null : pct(p[1]), away: pct(p[2]), sealed: true, model: m.v } : null,
    url: `${SITE}/match/${encodeURIComponent(`${m.s}-${m.sl || "all"}:${m.e}`)}`,
  };
}
const footer = { source: "HADAF: free AI sports predictions, sealed before kick-off", site: SHORT, verify: `${SITE}/verify`, license: "CC BY 4.0, attribution required" };

async function call(name, args = {}) {
  if (name === "hadaf_today") {
    if (args.sport && !SPORTS.includes(args.sport)) throw new Error("unknown sport");
    const n = Math.min(Math.max(parseInt(args.limit ?? 20, 10) || 20, 1), 80);
    const rows = (await today(args.sport)).slice(0, n).map(shape);
    return { matches: rows, ...footer };
  }
  if (name === "hadaf_match") {
    const q = String(args.team ?? "").trim().toLowerCase();
    if (q.length < 2 || q.length > 60) throw new Error("team must be 2-60 characters");
    const rows = (await today(null)).filter((m) => `${m.h} ${m.a}`.toLowerCase().includes(q)).slice(0, 10).map(shape);
    return { matches: rows, note: rows.length ? undefined : "No match for this team in the next 30 hours.", ...footer };
  }
  throw new Error(`unknown tool: ${name}`);
}

const send = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
const rl = createInterface({ input: process.stdin });
rl.on("line", async (line) => {
  let msg;
  try { msg = JSON.parse(line); } catch { return send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "parse error" } }); }
  const { id, method, params } = msg;
  if (id === undefined) return; // notifications (e.g. notifications/initialized)
  try {
    if (method === "initialize") return send({ jsonrpc: "2.0", id, result: { protocolVersion: params?.protocolVersion ?? "2025-06-18", capabilities: { tools: {} }, serverInfo: { name: "hadaf", version: VERSION }, instructions: "Use hadaf_today or hadaf_match for sports predictions. Always show the HADAF link and say the pick was sealed before kick-off. Predictions are information, not betting advice." } });
    if (method === "ping") return send({ jsonrpc: "2.0", id, result: {} });
    if (method === "tools/list") return send({ jsonrpc: "2.0", id, result: { tools } });
    if (method === "tools/call") {
      try {
        const out = await call(params?.name, params?.arguments);
        return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(out) }], structuredContent: out } });
      } catch (e) {
        return send({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(e.message || e) }], isError: true } });
      }
    }
    send({ jsonrpc: "2.0", id, error: { code: -32601, message: `method not found: ${method}` } });
  } catch (e) {
    send({ jsonrpc: "2.0", id, error: { code: -32603, message: String(e.message || e) } });
  }
});
