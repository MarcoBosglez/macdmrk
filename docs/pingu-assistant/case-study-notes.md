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
| role | direction, behavior rules and testing; most of the code written with Claude Code |
| status | live, or "keyword mode" until the key is set |
| heroImage | `docs/pingu-assistant/architecture.svg` exported to webp, or a screenshot of the chat |

## Section ideas (plain headings)

1. **Why I Built It.** The chat answered nine scripted questions and nothing
   else, and people already thought it was AI. Your earlier chatbot work is the
   reason it uses intents and entities. A first draft is below, under "Draft:
   Why I Built It". *Fill in: what you saw visitors type.*
2. **How It Works.** Chips answer locally; typed questions go to one model
   call that returns intent, project, language and a draft answer as JSON; an
   intent router decides which reply is shown. Use the architecture diagram.
3. **The Intents.** The 15 intents and which reply type each gets (table in
   README.md). Project questions are answered from that project's entry in
   `projects.ts`, so new projects need no chatbot changes.
4. **Handling "Ignore Your Instructions".** The guardrails table in README.md.
   The main point: off-topic questions and attempts to change the instructions
   always get a fixed reply. Other typed questions show text the model wrote,
   but it only sees the fact sheet and is cut at 400 characters. Chips and
   keyword mode never show model text.
5. **Running It for Free.** The keyword matcher runs when there's no key, the
   API fails, or a visitor hits the rate limit. Same reply types, no cost.
6. **Cost.** Chips are free. Typed questions run on Gemini's free tier, with
   Claude Haiku 5.5 (a fraction of a cent per question) as the paid option.
   The route swaps between them with one environment variable. *Replace with measured numbers from the Console or the
   function logs once it has real traffic.*
7. **What I'd Do Next.** A global rate limit with Upstash, Spanish canned
   answers, and an eval set built from logged intents.

## Draft: Why I Built It

> I had worked with chatbots before this one. In 2022, during my internship at
> NDS Cognitive Labs, I helped build the screens for managing the intents and entities
> that an IBM Watson chatbot was trained on. Intents are what the user wants to
> do, and entities are the things they mention. Later, at Capgemini, I built
> backend services that connected Blue, BBVA's AI assistant, to the bank's
> production systems.
>
> The first Pingu only had nine scripted answers, but people thought it was AI.
> When I decided to make it a real assistant, I went back to intents and
> entities. I wanted visitors to be able to type any question about me without
> being able to change Pingu's instructions.

Link "my internship" to `/work/nds-cognitive-labs-journal-publication`.

*Check before publishing: did Blue use intents and entities too, and are you
allowed to say so? The draft only repeats what your résumé and the site
already say about it.*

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
