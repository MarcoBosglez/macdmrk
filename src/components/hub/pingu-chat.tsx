"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-reduced-motion";
import s from "./pingu-chat.module.css";

type MessageStatus = "thinking" | "typing" | "done";
type ChatMessage = { id: number; role: "bot" | "user"; text: string; status: MessageStatus };

const OPENING = "hi! i'm pingu, marco's assistant while he's compiling. ask me the small stuff.";

const QA: { q: string; a: string }[] = [
  {
    q: "dev or artist?",
    a: "his main gig is as a software developer/backend engineer. illustration is mostly a hobby but open to comissions. two separate skill sets he keeps active.",
  },
  {
    q: "what do you build?",
    a: "backend APIs and services at bank scale. his last role was integrating BBVA's Blue AI assistant to its LLMs, frontends and databases.",
  },
  {
    q: "llm work?",
    a: "two years of it, through mid-2026. not prompt demos — the production plumbing: APIs, services and data flow between the models and a large banking system.",
  },
  {
    q: "what do you make art with?",
    a: "Clip Studio Paint mostly. he has also shipped Spotify campaign banners, which is art with a deadline.",
  },
  {
    q: "where are you?",
    a: "Redmond, Washington. Full-time on an M.S. in Computer Science at DigiPen since mid-2026. before that: Mexico City, four years of engineering work.",
  },
  {
    q: "are you legal to hire?",
    a: "not legally authorized to work with a student visa. open to internships and full-time after. native English and Spanish, C2 certified. ask him for specifics.",
  },
  {
    q: "stack?",
    a: "TypeScript, Node, Python, Java, React and Next.js; APIs, databases and scraping at volume. Clip Studio Paint the other side of his brain.",
  },
  {
    q: "coffee or tea?",
    a: "atole, and more of it. i get fish :)",
  },
  {
    q: "can i hire you?",
    a: "yes — open to work and commissions, replies in a day or two. the contact tab has the button. i'll remind him.",
  },
];

async function getAnswer(question: string): Promise<string> {
  const hit = QA.find((item) => item.q === question);
  return hit?.a ?? "ask him directly — that one's outside my script.";
}

let nextId = 1;

/** How many suggestion chips show at once; the ↻ chip pages through. */
const PAGE_SIZE = 4;

/**
 * The conversation itself — state plus `ask`. Lives in a hook so the
 * chat window and its suggestion chips can sit in different cells of
 * the hub's grid while sharing one conversation.
 */
export function usePinguChat() {
  const reduced = usePrefersReducedMotion();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: "bot", text: OPENING, status: "done" },
  ]);
  const [busy, setBusy] = useState(false);
  const [activeQ, setActiveQ] = useState<string | null>(null);
  const thinkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (thinkTimer.current) clearTimeout(thinkTimer.current);
      if (typeTimer.current) clearTimeout(typeTimer.current);
    };
  }, []);

  async function ask(question: string) {
    if (busy) return;
    setBusy(true);
    setActiveQ(question);

    const userMsg: ChatMessage = { id: nextId++, role: "user", text: question, status: "done" };
    const botId = nextId++;
    setMessages((prev) => [...prev, userMsg, { id: botId, role: "bot", text: "", status: "thinking" }]);

    const answer = await getAnswer(question);

    if (reduced) {
      setMessages((prev) =>
        prev.map((m) => (m.id === botId ? { ...m, text: answer, status: "done" } : m)),
      );
      setBusy(false);
      return;
    }

    thinkTimer.current = setTimeout(() => {
      setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, status: "typing" } : m)));
      let i = 0;
      const step = () => {
        i++;
        setMessages((prev) =>
          prev.map((m) => (m.id === botId ? { ...m, text: answer.slice(0, i) } : m)),
        );
        if (i < answer.length) {
          typeTimer.current = setTimeout(step, 14);
        } else {
          setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, status: "done" } : m)));
          setBusy(false);
        }
      };
      step();
    }, 1000);
  }

  return { messages, busy, activeQ, ask };
}

export type PinguChatState = ReturnType<typeof usePinguChat>;

/** The ask_marco.sh window: header, scrolling log, prompt input. */
export function PinguChatWindow({ chat, className = "" }: { chat: PinguChatState; className?: string }) {
  const listRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");

  // Auto-scroll to the newest message; the window itself never resizes.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.messages]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = draft.trim();
    if (!q || chat.busy) return;
    chat.ask(q);
    setDraft("");
  }

  return (
    <div className={`${s.window} ${className}`}>
      <div className={s.sunrise} aria-hidden="true" />
      <div className={s.header}>
        <span>ask_marco.sh</span>
        <span className={s.online}>● pingu is online</span>
      </div>

      <div ref={listRef} className={`pingu-scroll ${s.log}`}>
        {/* margin-top:auto on this wrapper bottom-aligns a short log
            without breaking scroll the way justify-content:flex-end does. */}
        <div className={s.logInner}>
          {chat.messages.map((m) => (
            <Bubble key={m.id} message={m} />
          ))}
        </div>
      </div>

      <form className={s.inputRow} onSubmit={submit}>
        <span className={s.prompt} aria-hidden="true">
          ❯
        </span>
        <input
          className={s.input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="ask pingu anything…"
          aria-label="Ask pingu a question"
          autoComplete="off"
        />
        <button type="submit" className={s.send} disabled={chat.busy || !draft.trim()} aria-label="Send">
          <ArrowUp size={16} strokeWidth={2.4} />
        </button>
      </form>
    </div>
  );
}

/** Suggested questions, PAGE_SIZE at a time, plus a ↻ chip to page. */
export function PinguSuggestions({ chat, className = "" }: { chat: PinguChatState; className?: string }) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(QA.length / PAGE_SIZE);
  const shown = QA.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  return (
    <div className={`${s.suggestions} ${className}`}>
      <div className={s.chipScroll}>
        {shown.map(({ q }) => (
          <button
            key={q}
            type="button"
            disabled={chat.busy}
            onClick={() => chat.ask(q)}
            className={`chip ${chat.activeQ === q ? "chip-filled" : ""}`}
          >
            {q}
          </button>
        ))}
      </div>
      {pages > 1 ? (
        <button
          type="button"
          className="chip"
          onClick={() => setPage((p) => (p + 1) % pages)}
          aria-label={`More questions (page ${page + 1} of ${pages})`}
        >
          ↻ {page + 1}/{pages}
        </button>
      ) : null}
    </div>
  );
}

function Bubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className={s.bubbleUser}>{message.text}</div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <PenguinAvatar />
      <div className={s.bubbleBot}>
        {message.status === "thinking" ? (
          <ThinkingDots />
        ) : (
          <>
            {message.text}
            {message.status === "typing" ? <span className={`animate-blink ${s.cursor}`}>▌</span> : null}
          </>
        )}
      </div>
    </div>
  );
}

function ThinkingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1">
      <span className={`h-[5px] w-[5px] rounded-full [animation:pingu-dot_1s_ease-in-out_infinite] ${s.dot}`} />
      <span className={`h-[5px] w-[5px] rounded-full [animation:pingu-dot_1s_ease-in-out_.16s_infinite] ${s.dot}`} />
      <span className={`h-[5px] w-[5px] rounded-full [animation:pingu-dot_1s_ease-in-out_.32s_infinite] ${s.dot}`} />
    </span>
  );
}

// A simple monoline penguin, just for the bot avatar.
function PenguinAvatar() {
  return (
    <span className={s.avatar}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[17px] w-[17px]"
        aria-hidden="true"
      >
        <path d="M12 3c-3.3 0-5.5 2.6-5.5 6.4 0 3-.9 5-1.8 7.1-.5 1.2.2 2.5 1.5 2.5h11.6c1.3 0 2-1.3 1.5-2.5-.9-2.1-1.8-4.1-1.8-7.1C17.5 5.6 15.3 3 12 3z" />
        <path d="M9 10.2c0-1.9 1.3-3.4 3-3.4s3 1.5 3 3.4-1.3 5.6-3 5.6-3-3.7-3-5.6z" />
        <path d="M12 11.6l1.4 1.1-1.4.9-1.4-.9z" fill="currentColor" stroke="none" />
        <circle cx="10.1" cy="8.6" r=".6" fill="currentColor" stroke="none" />
        <circle cx="13.9" cy="8.6" r=".6" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}
