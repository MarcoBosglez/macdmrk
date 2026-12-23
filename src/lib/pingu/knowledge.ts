// What pingu knows, shared by the chat window (client) and /api/pingu
// (server). Everything a visitor can be told comes from this file,
// src/lib/data/projects.ts or src/lib/data/links.ts. The model never gets
// anything else, so it can't leak anything else.
//
// See docs/pingu-assistant/README.md for how the pieces fit together.

/** Intents the classifier can return. Order doesn't matter. */
export const INTENTS = [
  // Answered with a fixed, hand-written reply (CANNED below).
  "role",
  "work",
  "llm_work",
  "art",
  "location",
  "work_authorization",
  "stack",
  "favorite_drink",
  "hiring",
  "contact",
  // Answered from a template filled with that project's data.
  "project",
  // Answered by the model, grounded in the fact sheet.
  "greeting",
  "other_about_marco",
  // Answered with DEFLECT.
  "off_topic",
  "instructions_change",
] as const;

export type Intent = (typeof INTENTS)[number];

export type CannedIntent = Exclude<
  Intent,
  "project" | "greeting" | "other_about_marco" | "off_topic" | "instructions_change"
>;

export type CannedAnswer = {
  /** Suggestion chip text. Clicking it answers locally, no API call. */
  q: string;
  a: string;
  /** Optional link shown under the answer. */
  link?: { href: string; label: string };
};

export const OPENING =
  "Hi! I'm Pingu, Marco's AI assistant. Ask me about his work, his projects or how to reach him. I'll do my best to answer in either Spanish or English! :)";

export const CANNED: Record<CannedIntent, CannedAnswer> = {
  role: {
    q: "dev or artist?",
    a: "His career is as a Software Engineer. Illustration is mostly a hobby, but he's open to commissions!",
  },
  work: {
    q: "what do you build?",
    a: "Backend APIs & services. His last role was integrating BBVA's Blue AI assistant to its mobile banking app millions of people use on a daily basis.",
  },
  llm_work: {
    q: "llm work?",
    a: "Two years of experience with LLMs and AI systems. He has integrated them into production systems, built pipelines for fine-tuning and prompt engineering, and used them to generate code, documentation and content.",
  },
  art: {
    q: "what do you make art with?",
    a: "Clip Studio Paint, and learning Blender!",
  },
  location: {
    q: "where are you?",
    a: "Redmond, Washington. Full-time on an M.S. in Computer Science at DigiPen. Before that: Mexico City, 4+ years of Engineering work.",
  },
  work_authorization: {
    q: "are you legal to hire?",
    a: "Not legally authorized to work with a student visa. Open to internships and full-time after. Native English and Spanish, C2 certified. Ask him for specifics.",
  },
  stack: {
    q: "stack?",
    a: "TypeScript, Node, Python, Java, React and Next.js; APIs, databases and scraping at volume.",
  },
  favorite_drink: {
    q: "coffee or tea?",
    a: "He's more of an atole guy ;p",
  },
  hiring: {
    q: "can i hire you?",
    a: "Yes! He's open to work and commissions, replies in a day or two. Click the 'More in Contact' button.",
    link: { href: "/contact", label: "contact" },
  },
  contact: {
    q: "how do i reach you?",
    a: "The contact page has his email, LinkedIn and GitHub. Replies in a day or two.",
    link: { href: "/contact", label: "contact" },
  },
};

/** Reply for off-topic messages and attempts to change pingu's instructions. */
export const DEFLECT =
  "I only answer questions about Marco and his work. For anything else, the contact page reaches him directly.";

/** Reply when nothing matched and the model isn't available. */
export const NO_MATCH = "Ask him directly, that one's outside my script :o";

/** Reply when the server can't be reached at all. */
export const OFFLINE = "I can't reach my notes right now. Suggestion chips still work, or try again in a minute or two :p";

/**
 * Why a typed question was answered without the model.
 * - rate_limit: this visitor sent more than 20 questions in 10 minutes
 * - quota: the provider's limit (Gemini free-tier quota, Claude spend limit) — HTTP 429,
 *   or the site's own cap on model calls per server instance (route.ts)
 * - busy: the provider is overloaded or down — HTTP 5xx / 529
 * - error: anything else (bad key, retired model, invalid answer)
 * No API key configured isn't a fallback: keyword mode is then the normal mode.
 */
export type FallbackReason = "rate_limit" | "quota" | "busy" | "error";

/** Reply when the model wasn't used and the keyword matcher found nothing. */
export const FALLBACK_REPLY: Record<FallbackReason, string> = {
  rate_limit:
    "The server reached its limit. You've asked a lot of questions in the last few minutes. Try again in 10 minutes or so. The suggestion chips still work tho!",
  quota:
    "I've reached my AI usage limit for now, so I can only answer the suggested questions and simple ones. Try again later. Contact him directly if it's urgent.",
  busy: "The AI model I use is overloaded right now, so I can only answer the suggested questions and simple ones. Try again in a minute.",
  error: "Something went wrong on my side and I couldn't answer that. Try again, or use the suggestion chips.",
};

/** Small note under a keyword-matched answer, so the visitor knows why it's a basic one. */
export const FALLBACK_NOTICE: Record<FallbackReason, string> = {
  rate_limit: "typed questions are paused for a few minutes, so this is a basic answer.",
  quota: "AI usage limit reached, so this is a basic answer.",
  busy: "the AI model is overloaded, so this is a basic answer.",
  error: "the AI model had an error, so this is a basic answer.",
};

/** Longest message a visitor can send, in characters. */
export const MAX_QUESTION_LENGTH = 300;

export type PinguReply = {
  text: string;
  link?: { href: string; label: string };
  /** Which intent answered, for logging and debugging. */
  intent: Intent | "unknown";
  /** "model" when Gemini/Claude classified the message, "keywords" for the free fallback. */
  source: "model" | "keywords" | "chip";
  /** True when the text was written by the model (not canned, template or fixed). */
  generated?: boolean;
  /** Set when the model should have answered but couldn't. */
  fallback?: FallbackReason;
  /** Shown in small text under the answer. */
  notice?: string;
};
