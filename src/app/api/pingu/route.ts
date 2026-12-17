// POST /api/pingu — answers a typed question in pingu's chat window on the hub.
//
// Flow (docs/pingu-assistant/README.md has the diagram):
//   1. validate the body, cap lengths, rate-limit by IP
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

// ---- rate limit -------------------------------------------------------
// In-memory, so it's per server instance and resets on cold starts. Good
// enough to stop one person looping the endpoint. The real caps are the
// provider's free-tier quota (Gemini) or the Console spend limit (Claude).

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

// ---- handler ----------------------------------------------------------

export async function POST(req: Request) {
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return Response.json({ error: "bad request" }, { status: 400 });
  }

  const { question, earlier } = body;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";

  const lang = guessLanguage(question);
  if (!provider) return reply(keywordReply(question, lang));
  if (rateLimited(ip)) return reply(keywordReply(question, lang, "rate_limit"));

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
 */
function fallbackReason(err: unknown): FallbackReason {
  const status =
    typeof err === "object" && err !== null && "status" in err ? Number((err as { status: unknown }).status) : NaN;
  if (status === 429) return "quota";
  if (status >= 500) return "busy";
  if (err instanceof Error && /abort|timed? ?out/i.test(`${err.name} ${err.message}`)) return "busy";
  return "error";
}

/**
 * Intent → reply. The only place model text can reach the visitor.
 * - off_topic / instructions_change: always the fixed DEFLECT reply
 * - everything else: the model's answer to the specific question, grounded
 *   in the fact sheet, plus the link that fits the intent. If the answer
 *   comes back empty, Marco's canned reply or the project template is used.
 */
function route(turn: Turn): PinguReply {
  const { intent, project, language, answer } = turn;
  const text = trim(answer);

  if (intent === "instructions_change" || intent === "off_topic") return deflect(intent, "model");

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
