"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { usePrefersReducedMotion } from "@/lib/hooks/use-reduced-motion";
import { useLocale } from "@/components/providers/locale-provider";
import { PROJECTS } from "@/lib/data/projects";
import {
  CANNED,
  MAX_QUESTION_LENGTH,
  OFFLINE,
  OPENING,
  type CannedIntent,
  type PinguReply,
} from "@/lib/pingu/knowledge";
import s from "./pingu-chat.module.css";

type MessageStatus = "thinking" | "typing" | "done";
type ChatMessage = {
  id: number;
  role: "bot" | "user";
  text: string;
  status: MessageStatus;
  link?: { href: string; label: string };
  /** Small note under the answer, e.g. why it's a basic keyword answer. */
  notice?: string;
  /** Which intent answered; maps to the "sources" chips under the answer. */
  intent?: PinguReply["intent"];
};

/** Suggestion chips, in display order. Each answers locally, no API call. */
const QA = (Object.entries(CANNED) as [CannedIntent, (typeof CANNED)[CannedIntent]][]).map(
  ([intent, c]) => ({ intent, ...c }),
);

/** A chip's question gets its canned answer; anything typed goes to /api/pingu. */
async function getAnswer(question: string, earlier: string[]): Promise<Pick<PinguReply, "text" | "link" | "notice" | "intent">> {
  const chip = QA.find((item) => item.q === question);
  if (chip) return { text: chip.a, link: chip.link, intent: chip.intent };
  try {
    const res = await fetch("/api/pingu", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, earlier }),
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as PinguReply;
    return { text: data.text, link: data.link, notice: data.notice, intent: data.intent };
  } catch {
    return { text: OFFLINE, intent: "unknown" };
  }
}

let nextId = 1;

/** How many suggestion chips show at once; the ↻ chip pages through. */
const PAGE_SIZE = 4;

/**
 * The conversation itself — state plus `ask`. Kept in a hook so the
 * hub can own one conversation and hand it to the window.
 */
export function usePinguChat() {
  const reduced = usePrefersReducedMotion();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 0, role: "bot", text: OPENING, status: "done" },
  ]);
  const [busy, setBusy] = useState(false);
  /** Chip questions already asked, so the next set of chips skips them. */
  const [asked, setAsked] = useState<string[]>([]);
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
    if (QA.some((item) => item.q === question)) {
      setAsked((prev) => (prev.includes(question) ? prev : [...prev, question]));
    }

    // The visitor's last few questions give follow-ups ("and where is he?")
    // context. Pingu's own replies are never sent back to the server.
    const earlier = messages
      .filter((m) => m.role === "user")
      .slice(-3)
      .map((m) => m.text);

    const userMsg: ChatMessage = { id: nextId++, role: "user", text: question, status: "done" };
    const botId = nextId++;
    setMessages((prev) => [...prev, userMsg, { id: botId, role: "bot", text: "", status: "thinking" }]);

    const startedAt = Date.now();
    const { text: answer, link, notice, intent } = await getAnswer(question, earlier);

    if (reduced) {
      setMessages((prev) =>
        prev.map((m) => (m.id === botId ? { ...m, text: answer, link, notice, intent, status: "done" } : m)),
      );
      setBusy(false);
      return;
    }

    // Keep the thinking dots up for about a second in total; a slow API
    // call has already used some of that.
    const thinkFor = Math.max(0, 1000 - (Date.now() - startedAt));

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
          setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, link, notice, intent, status: "done" } : m)));
          setBusy(false);
        }
      };
      step();
    }, thinkFor);
  }

  return { messages, busy, asked, ask };
}

export type PinguChatState = ReturnType<typeof usePinguChat>;

type Source = { href: string; label: string };

const ABOUT: Source = { href: "/about", label: "about" };
const CONTACT: Source = { href: "/contact", label: "contact" };

/** Page each topic's facts come from, for answers that carry no link of their own. */
const TOPIC_PAGE: Partial<Record<PinguReply["intent"], Source>> = {
  role: ABOUT,
  work: ABOUT,
  llm_work: ABOUT,
  stack: ABOUT,
  location: ABOUT,
  work_authorization: ABOUT,
  art: { href: "/gallery", label: "illustrations" },
  hiring: CONTACT,
  contact: CONTACT,
};

/**
 * The "sources" chips under an answer: the page the reply links to (a
 * project page or /contact) plus the page its topic comes from. Off-topic
 * and injection replies, and anything unmatched, get none.
 */
function sourcesFor(message: ChatMessage, locale: "en" | "es"): Source[] {
  const { intent, link } = message;
  if (!intent || intent === "off_topic" || intent === "instructions_change" || intent === "unknown") return [];
  const out: Source[] = [];
  if (link?.href.startsWith("/work/")) {
    const p = PROJECTS.find((x) => `/work/${x.slug}` === link.href);
    out.push({ href: link.href, label: p ? (locale === "es" && p.title.es) || p.title.en : "project" });
  } else if (link?.href === "/contact") {
    out.push(CONTACT);
  }
  const topic = TOPIC_PAGE[intent];
  if (topic && !out.some((src) => src.href === topic.href)) out.push(topic);
  return out;
}

/** Pingu's chat card: gradient ring, header, scrolling log with chips, prompt input. */
export function PinguChatWindow({ chat, className = "" }: { chat: PinguChatState; className?: string }) {
  const { t, locale } = useLocale();
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");
  /** True when the last question came from the input, so focus goes back there. */
  const typedLast = useRef(false);

  // Auto-scroll to the newest message, and again when the chips reappear.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.messages, chat.busy]);

  // The input is disabled while pingu answers, which drops focus; hand it
  // back once the answer is done so the visitor can keep typing.
  useEffect(() => {
    if (!chat.busy && typedLast.current) inputRef.current?.focus();
  }, [chat.busy]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = draft.trim();
    if (!q || chat.busy) return;
    typedLast.current = true;
    chat.ask(q);
    setDraft("");
  }

  function askChip(q: string) {
    typedLast.current = false;
    chat.ask(q);
  }

  const last = chat.messages[chat.messages.length - 1];
  const status = !chat.busy
    ? t.hub.pingu.online
    : last?.status === "thinking"
      ? t.hub.pingu.thinking
      : t.hub.pingu.answering;

  return (
    <>
      <div className={`${s.ring} ${className}`}>
        <div className={s.card}>
          <div className={s.header}>
            <span className={s.title}>
              <span className={s.name}>Pingu</span>
              <span className={s.badge}>
                <StarIcon size={10} />
                AI
              </span>
            </span>
            <span className={`${s.status} ${chat.busy ? s.statusBusy : ""}`} aria-live="polite">
              <span className={s.statusDot} aria-hidden="true" />
              {status}
            </span>
          </div>

          <div ref={listRef} className={`pingu-scroll ${s.log}`}>
            {/* margin-top:auto on this wrapper bottom-aligns a short log
                without breaking scroll the way justify-content:flex-end does. */}
            <div className={s.logInner}>
              {chat.messages.map((m) => (
                <Bubble key={m.id} message={m} sources={sourcesFor(m, locale)} />
              ))}
              {chat.busy ? null : <Suggestions asked={chat.asked} onAsk={askChip} />}
            </div>
          </div>

          <form className={s.inputRow} onSubmit={submit}>
            <StarIcon size={18} outline className={s.prompt} />
            <input
              ref={inputRef}
              className={s.input}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={chat.busy ? "pingu is answering…" : "ask pingu about marco…"}
              aria-label="Ask pingu, the AI assistant, a question about Marco"
              autoComplete="off"
              maxLength={MAX_QUESTION_LENGTH}
              disabled={chat.busy}
            />
            <button type="submit" className={s.send} disabled={chat.busy || !draft.trim()} aria-label="Send">
              <ArrowUp size={17} strokeWidth={2.6} />
            </button>
          </form>
        </div>
      </div>
      <p className={s.disclaimer}>{t.hub.pingu.disclaimer}</p>
    </>
  );
}

/**
 * Suggested questions at the end of the log, PAGE_SIZE at a time, with a
 * ↻ chip to page. Questions already asked drop out; once every one has
 * been asked, the full list comes back.
 */
function Suggestions({ asked, onAsk }: { asked: string[]; onAsk: (q: string) => void }) {
  const [page, setPage] = useState(0);
  const fresh = QA.filter((item) => !asked.includes(item.q));
  const pool = fresh.length ? fresh : QA;
  const pages = Math.ceil(pool.length / PAGE_SIZE);
  const current = page % pages;
  const shown = pool.slice(current * PAGE_SIZE, current * PAGE_SIZE + PAGE_SIZE);

  return (
    <div className={s.suggestions} role="group" aria-label="Suggested questions">
      {shown.map(({ q }) => (
        <button key={q} type="button" onClick={() => onAsk(q)} className={s.chip}>
          <StarIcon size={11} className={s.chipStar} />
          {q}
        </button>
      ))}
      {pages > 1 ? (
        <button
          type="button"
          className={s.chip}
          onClick={() => setPage((p) => (p + 1) % pages)}
          aria-label={`More questions (page ${current + 1} of ${pages})`}
        >
          ↻ {current + 1}/{pages}
        </button>
      ) : null}
    </div>
  );
}

function Bubble({ message, sources }: { message: ChatMessage; sources: Source[] }) {
  const { t } = useLocale();

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className={s.bubbleUser}>{message.text}</div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <OrbAvatar />
      <div className={s.bubbleBot}>
        {message.status === "thinking" ? (
          <span className={s.thinking}>
            <span className={s.dots} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className={s.shimmer}>{t.hub.pingu.thinkingBubble}</span>
          </span>
        ) : (
          <>
            {message.id === 0 ? <Greeting text={message.text} /> : message.text}
            {message.status === "typing" ? <span className={s.caret} aria-hidden="true" /> : null}
            {message.status === "done" && message.notice ? (
              <span className={s.notice}>{message.notice}</span>
            ) : null}
            {message.status === "done" && sources.length ? (
              <span className={s.sources}>
                <span className={s.sourcesLabel}>{t.hub.pingu.sources}</span>
                {sources.map((src) => (
                  <Link key={src.href} href={src.href} className={s.source}>
                    ↗ {src.label}
                  </Link>
                ))}
              </span>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}

/** The opening line, with the first "pingu" (any case) in gradient text. */
function Greeting({ text }: { text: string }) {
  const i = text.toLowerCase().indexOf("pingu");
  if (i < 0) return <>{text}</>;
  const end = i + "pingu".length;
  return (
    <>
      {text.slice(0, i)}
      <span className={s.gradText}>{text.slice(i, end)}</span>
      {text.slice(end)}
    </>
  );
}

/** Four-point star used for the AI badge, the chips and the input prompt. */
function StarIcon({ size, outline = false, className }: { size: number; outline?: boolean; className?: string }) {
  return (
    <svg
      viewBox="-1 -1 26 26"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      fill={outline ? "none" : "currentColor"}
      stroke={outline ? "currentColor" : "none"}
      strokeWidth={outline ? 1.7 : 0}
      strokeLinejoin="round"
    >
      <path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" />
    </svg>
  );
}

// The bot avatar: a gradient orb with the
// monoline penguin on top.
function OrbAvatar() {
  return (
    <span className={s.avatar}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={s.avatarGlyph}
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
