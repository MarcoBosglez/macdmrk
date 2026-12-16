# Case study notes: Pingu assistant

Raw material for a future `projects.ts` entry. These are facts and section
ideas, not finished copy: write the final text in your own first-person voice,
the same way as the web-portfolio entry, and check it against the copy rules in
CLAUDE.md.

## Listing fields (suggested)

| Field | Suggestion |
|---|---|
| slug | `pingu-assistant` |
| category | `personal` |
| kindLabel | "AI Assistant" / "Asistente con IA" |
| years / startYear | 2026 |
| tags | Gemini API, Claude API, Next.js, TypeScript, Intent Classification, Structured Outputs, Prompt Injection |
| url | the macdmrk repo, if public |
| demoUrl | the hub page, where the chat lives |
| role | everything (design, backend, UI) |
| status | live, or "keyword mode" until the key is set |
| heroImage | `docs/pingu-assistant/architecture.svg` exported to webp, or a screenshot of the chat |

## Section ideas (plain headings)

1. **Why I Built It.** The chat answered nine scripted questions and nothing
   else. You want typed questions answered without the site saying something
   you didn't write. *Fill in: what you saw visitors type, and the link to your
   intent/entity work at your previous job.*
2. **How It Works.** Chips answer locally; typed questions go to one model
   call that returns intent, project, language and a draft answer as JSON; an
   intent router picks one of four reply types. Use the architecture diagram.
3. **The Intents.** The 15 intents and which reply type each gets (table in
   README.md). Project questions use a template from `projects.ts`, so new
   projects need no chatbot changes.
4. **Handling "Ignore Your Instructions".** The guardrails table in README.md.
   The main point: the model can be talked into a wrong intent, but every
   intent's worst case is something you wrote or a fixed reply. Only
   `greeting` and `other_about_marco` show model text, and that text only sees
   the fact sheet.
5. **Running It for Free.** The keyword matcher runs when there's no key, the
   API fails, or a visitor hits the rate limit. Same reply types, no cost.
6. **Cost.** Chips are free. Typed questions run on Gemini's free tier, with
   Claude Haiku 5.5 (a fraction of a cent per question) as the paid option.
   The route swaps between them with one environment variable. *Replace with measured numbers from the Console or the
   function logs once it has real traffic.*
7. **What I'd Do Next.** A global rate limit with Upstash, Spanish canned
   answers, and an eval set built from logged intents.

## Facts to quote

- Input capped at 300 characters, generated answers at 400.
- Rate limit: 20 typed questions per 10 minutes per IP, then keyword mode.
- The model gets the visitor's last three questions as quoted data. Pingu's
  own replies are never sent back.
- Project slugs are an enum in the output schema, so the model can't name a
  project that doesn't exist.
- One model call per typed question (classification and draft answer together).

## Still to measure

- Real cost per question and per month.
- Classification accuracy on the testing table in README.md (and on real
  questions once logged).
- Average response time with the model versus keyword mode.
