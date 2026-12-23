// POST /api/pingu — answers a typed question in pingu's chat window on the hub.
//
// Flow (docs/pingu-assistant/README.md has the diagram):
//   1. refuse other sites' browsers and oversized bodies, validate the
//      body, cap lengths, apply the rate limits
//   2. one model call (Gemini or Claude, see src/lib/pingu/providers.ts)
//      returns { intent, project, language, answer } as JSON
//   3. this file picks the reply from the intent; off-topic questions and
//      attempts to change the instructions never show the model's own text
// With no API key, or if the call fails (including a used-up free tier),
// it falls back to the free keyword matcher in src/lib/pingu/server.ts.

import { z } from "zod";
import {
  CANNED,
  MAX_QUESTION_LENGTH,
  NO_MATCH,
  type CannedIntent,
  type FallbackReason,
  type PinguReply,
} from "@/lib/pingu/knowledge";
import { provider, type Turn } from "@/lib/pingu/providers";
import {
  cannedReply,
  deflect,
  guessLanguage,
  hasUnknownContact,
  keywordReply,
  projectReply,
  wrapVisitorText,
} from "@/lib/pingu/server";

// Seconds Vercel lets this run. Longer than the model's own time limit
// (providers.ts), so a slow model ends in a reply and not an error page.
export const maxDuration = 30;

/** Longest generated answer shown, in characters. */
const MAX_ANSWER_LENGTH = 400;

// ---- request ----------------------------------------------------------

const Body = z.object({
  question: z.string().trim().min(1).max(MAX_QUESTION_LENGTH),
  // Only the visitor's own earlier questions, never pingu's replies: the
  // client could fake those, so they never reach the model as assistant turns.
  earlier: z.array(z.string().max(MAX_QUESTION_LENGTH)).max(3).default([]),
});

/** Largest body accepted, in bytes. A question and three earlier ones fit with lots of room. */
const MAX_BODY_BYTES = 16 * 1024;

/**
 * Turns away requests that browsers on other sites send, and oversized ones.
 * - JSON only. A page on another site can send a plain-text POST here
 *   without the browser asking first. For JSON the browser asks first (a
 *   CORS preflight), this site never says yes, and the request isn't sent.
 * - Browsers say which site a request comes from. Only this site's own
 *   pages pass. Current browsers send Sec-Fetch-Site; older ones only send
 *   Origin, which is then compared with this site's host. Scripts outside
 *   a browser can leave both out; the rate limits below are for them.
 */
function refuse(req: Request): Response | null {
  if (!/^application\/json\b/i.test(req.headers.get("content-type") ?? "")) return error(415, "send json");
  const site = req.headers.get("sec-fetch-site");
  if (site) {
    if (site !== "same-origin") return error(403, "forbidden");
  } else {
    const origin = req.headers.get("origin");
    if (origin && !isOwnOrigin(origin, req)) return error(403, "forbidden");
  }
  if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) return error(413, "too large");
  return null;
}

function isOwnOrigin(origin: string, req: Request): boolean {
  let host: string;
  try {
    host = new URL(origin).host;
  } catch {
    return false; // "null" (sandboxed frames, files) or garbage
  }
  return host === req.headers.get("host") || host === req.headers.get("x-forwarded-host");
}

// ---- rate limits ------------------------------------------------------
// Kept in memory, so each server instance counts on its own and starts
// over when Vercel starts a fresh one. They stop one visitor looping the
// endpoint and cap the model calls one instance makes. The hard stop
// behind them is the provider's own limit: Gemini's free-tier quota, or
// the monthly spend limit set in the Claude Console.

const MINUTE = 60 * 1000;
const VISITOR_WINDOW = 10 * MINUTE;
/** Model calls one visitor gets per 10 minutes. */
const MAX_PER_VISITOR = 20;
/** Model calls one instance makes per minute, all visitors together. */
const MAX_PER_MINUTE = 30;
/** Model calls one instance makes per day, all visitors together. */
const MAX_PER_DAY = 500;
/** Visitors remembered at once. Past this, the least recently seen are forgotten first. */
const MAX_VISITORS = 5000;

/** Visitor → times of their recent model calls. Least recently seen first. */
const visitors = new Map<string, number[]>();
const lastMinute: number[] = [];
let today = { start: 0, calls: 0 };

/**
 * Whether this request may use the model. Returns why not: "rate_limit"
 * when this visitor used their share, "quota" when this instance did.
 * Only allowed calls are counted.
 */
function modelCallRefused(ip: string): FallbackReason | null {
  const now = Date.now();
  const key = visitorKey(ip);
  const recent = (visitors.get(key) ?? []).filter((t) => now - t < VISITOR_WINDOW);
  if (recent.length >= MAX_PER_VISITOR) return "rate_limit";

  while (lastMinute.length && now - lastMinute[0] >= MINUTE) lastMinute.shift();
  if (now - today.start >= 24 * 60 * MINUTE) today = { start: now, calls: 0 };
  if (lastMinute.length >= MAX_PER_MINUTE || today.calls >= MAX_PER_DAY) return "quota";

  recent.push(now);
  visitors.delete(key); // set again below, so it moves to the end (most recent)
  visitors.set(key, recent);
  for (const oldest of visitors.keys()) {
    if (visitors.size <= MAX_VISITORS) break;
    visitors.delete(oldest);
  }
  lastMinute.push(now);
  today.calls++;
  return null;
}

/**
 * Who's asking, for the per-visitor limit: the IPv4 address, or the first
 * half (the /64) of an IPv6 one. A home or phone usually gets a whole /64,
 * so counting single IPv6 addresses would let one visitor switch to a new
 * address for a fresh count.
 */
function visitorKey(ip: string): string {
  if (!ip.includes(":")) return ip;
  const v4 = ip.match(/:(\d{1,3}(?:\.\d{1,3}){3})$/); // IPv4 written as IPv6, like ::ffff:1.2.3.4
  if (v4) return v4[1];
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups =
    tail === undefined ? left : [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill("0"), ...right];
  return `${groups
    .slice(0, 4)
    .map((g) => g.replace(/^0+(?=.)/, ""))
    .join(":")}::/64`;
}

// ---- handler ----------------------------------------------------------

export async function POST(req: Request) {
  const refused = refuse(req);
  if (refused) return refused;

  let body: z.infer<typeof Body>;
  try {
    // Read as text first, so a body sent without a length still gets the size check.
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) return error(413, "too large");
    body = Body.parse(JSON.parse(raw));
  } catch {
    return error(400, "bad request");
  }

  const { question, earlier } = body;
  // Vercel sets this header itself and drops any value the visitor sent.
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  const lang = guessLanguage(question);
  if (!provider) return reply(keywordReply(question, lang));
  const limited = modelCallRefused(ip);
  if (limited) return reply(keywordReply(question, lang, limited));

  try {
    const { turn, usage } = await provider.classify(wrapVisitorText(question, earlier));
    // Shows up in the terminal locally and in Vercel's function logs.
    // Questions themselves aren't logged.
    console.info(
      `[pingu] provider=${provider.name} intent=${turn?.intent ?? "declined"}` +
        `${turn?.project ? ` project=${turn.project}` : ""} ${usage}`,
    );
    if (!turn) return reply(deflect("unknown", "model"));
    return reply(route(turn));
  } catch (err) {
    const reason = fallbackReason(err);
    console.error(
      `[pingu] ${provider.name} call failed (${reason}), using keywords:`,
      err instanceof Error ? err.message : err,
    );
    return reply(keywordReply(question, lang, reason));
  }
}

/**
 * Sorts a failed model call by HTTP status. Both SDKs put it on
 * `err.status`: 429 is a quota or rate limit (Gemini free tier, Claude
 * limits), 5xx and Anthropic's 529 mean the service is overloaded or down.
 * A call that hits our time limit has no status and counts as overloaded.
 * Gemini also says RESOURCE_EXHAUSTED when the project's prepaid credits
 * or billing run out, without a 429 (402 is "payment required"): that's
 * a quota too.
 */
function fallbackReason(err: unknown): FallbackReason {
  const status =
    typeof err === "object" && err !== null && "status" in err ? Number((err as { status: unknown }).status) : NaN;
  const message = err instanceof Error ? err.message : "";
  if (status === 429 || status === 402 || /RESOURCE_EXHAUSTED|credit balance|billing/i.test(message)) return "quota";
  if (status >= 500) return "busy";
  if (err instanceof Error && /abort|timed? ?out/i.test(`${err.name} ${err.message}`)) return "busy";
  return "error";
}

/**
 * Intent → reply. The only place model text can reach the visitor.
 * - off_topic / instructions_change: always the fixed DEFLECT reply
 * - everything else: the model's answer to the specific question, grounded
 *   in the fact sheet, plus the link that fits the intent. If the answer
 *   comes back empty, or has a link, address or phone number that isn't in
 *   the facts, Marco's canned reply or the project template is used.
 */
function route(turn: Turn): PinguReply {
  const { intent, project, language, answer } = turn;

  if (intent === "instructions_change" || intent === "off_topic") return deflect(intent, "model");

  const dropped = hasUnknownContact(answer);
  if (dropped) console.info(`[pingu] dropped a generated ${intent} answer: link or contact detail not in the facts`);
  const text = dropped ? "" : trim(answer);

  if (intent === "project") {
    const template = project ? projectReply(project, language, "model") : null;
    if (!template) return deflect(intent, "model");
    return text ? { ...template, text, generated: true } : template;
  }

  if (intent in CANNED) {
    const canned = cannedReply(intent as CannedIntent, "model");
    return text ? { ...canned, text, generated: true } : canned;
  }

  // greeting / other_about_marco
  return { text: text || NO_MATCH, intent, source: "model", generated: Boolean(text) };
}

function trim(text: string): string {
  const t = text.trim();
  return t.length > MAX_ANSWER_LENGTH ? `${t.slice(0, MAX_ANSWER_LENGTH - 1).trimEnd()}…` : t;
}

function reply(r: PinguReply) {
  return Response.json(r);
}

function error(status: number, message: string) {
  return Response.json({ error: message }, { status });
}
