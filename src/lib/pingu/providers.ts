// The model call behind /api/pingu, for each provider. Both return the
// same Turn (intent, project, language, answer), so the route, the intent
// router and the keyword fallback don't care which one answered.

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { INTENTS } from "./knowledge";
import { PROJECT_SLUGS, SYSTEM_PROMPT } from "./server";

export const Turn = z.object({
  intent: z.enum(INTENTS),
  project: z.enum(PROJECT_SLUGS).nullable(),
  language: z.enum(["en", "es"]),
  // The model reads this description as it writes the field, which works
  // better for accents than the same rule in the system prompt alone.
  answer: z
    .string()
    .describe(
      "The answer, in the visitor's language. Spanish must be spelled correctly, with every accent and ñ: años, más, último, móvil, está, también, maestría, computación, aplicación, México.",
    ),
});
export type Turn = z.infer<typeof Turn>;

/** `turn: null` means the provider declined to answer (safety block or refusal). */
export type ClassifyResult = { turn: Turn | null; usage: string };

/** Longest wait for the model. After this the visitor gets the "busy" reply. */
const MODEL_TIMEOUT_MS = 12_000;

export type Provider = {
  name: "gemini" | "claude";
  classify: (userText: string) => Promise<ClassifyResult>;
};

// ---- Gemini (Google AI Studio free tier) -------------------------------

// Free-tier models and limits change; check https://ai.google.dev/gemini-api/docs/models
// and your project's limits in Google AI Studio. Override with GEMINI_MODEL.
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

// Gemini takes a plain JSON Schema; drop the $schema marker zod adds.
const { $schema: _unused, ...TURN_JSON_SCHEMA } = z.toJSONSchema(Turn) as Record<string, unknown>;
void _unused;

function geminiProvider(apiKey: string): Provider {
  const ai = new GoogleGenAI({ apiKey });
  return {
    name: "gemini",
    async classify(userText) {
      const ask = () => ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: userText,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseJsonSchema: TURN_JSON_SCHEMA,
          maxOutputTokens: 1024,
          httpOptions: { timeout: MODEL_TIMEOUT_MS },
        },
      });
      // The free tier often answers 503 "high demand" for a moment, so try
      // once more. Other errors (quota, time limit) go straight to the route.
      const res = await ask().catch(async (err) => {
        if ((err as { status?: number })?.status !== 503) throw err;
        await new Promise((r) => setTimeout(r, 800));
        return ask();
      });
      const u = res.usageMetadata;
      const usage =
        `model=${GEMINI_MODEL} in=${u?.promptTokenCount ?? 0} out=${u?.candidatesTokenCount ?? 0}` +
        ` thoughts=${u?.thoughtsTokenCount ?? 0} ~$0 on the free tier`;

      const text = res.text;
      if (res.promptFeedback?.blockReason || !text) return { turn: null, usage };
      const parsed = Turn.safeParse(JSON.parse(text));
      if (!parsed.success) throw new Error(`gemini returned an invalid turn: ${parsed.error.message}`);
      return { turn: parsed.data, usage };
    },
  };
}

// ---- Claude (Anthropic API, paid per token) ----------------------------

// Cheapest current Claude model; "claude-opus-5-5" works with the same code.
const CLAUDE_MODEL = "claude-haiku-5-5";

// Claude Haiku 5.5 list prices in $ per million tokens (prompts up to 100K
// tokens). Only for the estimate in the log line; the Console is the real
// bill. Update these if you change CLAUDE_MODEL.
const PRICE = { input: 0.1, output: 0.5, cacheWrite: 0.125, cacheRead: 0.01 };

function claudeProvider(): Provider {
  const client = new Anthropic({ timeout: MODEL_TIMEOUT_MS, maxRetries: 0 });
  return {
    name: "claude",
    async classify(userText) {
      const res = await client.messages.parse({
        model: CLAUDE_MODEL,
        max_tokens: 2048,
        output_config: { effort: "low", format: zodOutputFormat(Turn) },
        system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
        messages: [{ role: "user", content: userText }],
      });
      const { input_tokens, output_tokens } = res.usage;
      const cacheWrite = res.usage.cache_creation_input_tokens ?? 0;
      const cacheRead = res.usage.cache_read_input_tokens ?? 0;
      const cost =
        (input_tokens * PRICE.input +
          output_tokens * PRICE.output +
          cacheWrite * PRICE.cacheWrite +
          cacheRead * PRICE.cacheRead) /
        1_000_000;
      const usage =
        `model=${CLAUDE_MODEL} in=${input_tokens} cache_write=${cacheWrite} cache_read=${cacheRead}` +
        ` out=${output_tokens} ~$${cost.toFixed(6)}`;

      if (res.stop_reason === "refusal" || !res.parsed_output) return { turn: null, usage };
      return { turn: res.parsed_output, usage };
    },
  };
}

// ---- selection ---------------------------------------------------------

function pickProvider(): Provider | null {
  const wanted = process.env.PINGU_PROVIDER?.toLowerCase();
  const gemini = process.env.GEMINI_API_KEY;
  const claude = process.env.ANTHROPIC_API_KEY;

  if (wanted === "gemini") return gemini ? geminiProvider(gemini) : null;
  if (wanted === "claude") return claude ? claudeProvider() : null;
  if (gemini) return geminiProvider(gemini);
  if (claude) return claudeProvider();
  return null;
}

/** Built once per server instance; null means keyword mode. */
export const provider = pickProvider();
