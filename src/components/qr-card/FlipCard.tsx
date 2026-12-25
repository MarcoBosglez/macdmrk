"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnimationEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useReducedMotion } from "motion/react";
import { useSound } from "@/components/providers/sound-provider";
import s from "./flip-card.module.css";

// Turns a card over in 3D. A click anywhere on either face turns it
// (controls inside a face can stop their own clicks). Each face can
// also show a FlipCornerTab, a real button in its top-right corner.
// Keyboard: the card is focusable, Enter, Space or F turns it, Esc
// returns to the front.
//
// First visit only: once the intro screen is gone, the card gives one
// small tilt so people notice it turns. Remembered in localStorage.

const WIGGLE_KEY = "hub-card-wiggled";
const WIGGLE_DELAY_MS = 1500;

type FlipCardState = {
  flipped: boolean;
  flip: (next: boolean) => void;
};

const FlipCardContext = createContext<FlipCardState>({ flipped: false, flip: () => {} });

/** For either face: whether the card is turned over, and a way to turn it. */
export function useFlipCard() {
  return useContext(FlipCardContext);
}

type FlipCardProps = {
  /** Accessible name for the card; should say how to turn it. */
  label: string;
  front: ReactNode;
  frontClassName?: string;
  back: ReactNode;
  backClassName?: string;
};

function markWiggled() {
  try {
    localStorage.setItem(WIGGLE_KEY, "1");
  } catch {
    // Storage blocked: the hint may play again next visit, that's all.
  }
}

export function FlipCard({ label, front, frontClassName = "", back, backClassName = "" }: FlipCardProps) {
  const { playClick } = useSound();
  const reducedMotion = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [wiggling, setWiggling] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    try {
      if (localStorage.getItem(WIGGLE_KEY) === "1") return;
    } catch {
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    let observer: MutationObserver | undefined;
    const start = () => {
      timer = setTimeout(() => {
        setWiggling(true);
        markWiggled();
      }, WIGGLE_DELAY_MS);
    };

    // The once-per-tab intro holds <html class="intro-open"> while it
    // is up; wait for it to lift so the hint isn't played behind it.
    const root = document.documentElement;
    if (root.classList.contains("intro-open")) {
      observer = new MutationObserver(() => {
        if (root.classList.contains("intro-open")) return;
        observer?.disconnect();
        start();
      });
      observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    } else {
      start();
    }

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, [reducedMotion]);

  function setFlip(next: boolean) {
    if (next === flipped) return;
    // Focus inside the card is on the face being hidden, which turns
    // inert and would drop focus to <body>; keep it on the card instead.
    const scene = sceneRef.current;
    if (scene && scene !== document.activeElement && scene.contains(document.activeElement)) scene.focus();
    playClick("cardFlip");
    setWiggling(false);
    markWiggled();
    setFlipped(next);
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape") {
      if (flipped) setFlip(false);
      return;
    }
    // Enter and Space only when the card itself has focus, so they keep
    // working on the buttons inside it.
    const onCard = e.target === e.currentTarget;
    if (e.key === "f" || e.key === "F" || (onCard && (e.key === "Enter" || e.key === " "))) {
      e.preventDefault();
      setFlip(!flipped);
    }
  }

  function onWiggleEnd(e: AnimationEvent<HTMLDivElement>) {
    // Animations inside the card bubble up here too.
    if (e.target === e.currentTarget) setWiggling(false);
  }

  return (
    // A group, not role="button": a button's children are hidden from
    // screen readers, and the front has its own buttons (eye switch,
    // music control).
    <div ref={sceneRef} className={s.scene} tabIndex={0} role="group" aria-label={label} onKeyDown={onKeyDown}>
      <div className={`${s.wiggle} ${wiggling ? s.wiggling : ""}`} onAnimationEnd={onWiggleEnd}>
        <FlipCardContext.Provider value={{ flipped, flip: setFlip }}>
          <div className={`${s.flip} ${flipped ? s.flipped : ""}`}>
          <div
            className={`${s.face} ${s.front} ${frontClassName}`}
            onClick={() => setFlip(true)}
            inert={flipped}
            aria-hidden={flipped || undefined}
          >
            {front}
          </div>
          <div
            className={`${s.face} ${s.back} ${backClassName}`}
            onClick={() => setFlip(false)}
            inert={!flipped}
            aria-hidden={!flipped || undefined}
          >
            {back}
          </div>
          </div>
        </FlipCardContext.Provider>
      </div>
    </div>
  );
}

/** Folded corner in the top-right of a face that turns the card. The
    face sets its colours with --tab-bg, --tab-fg and --tab-focus. */
export function FlipCornerTab({ label, className = "" }: { label: string; className?: string }) {
  const { flipped, flip } = useFlipCard();
  return (
    <button
      type="button"
      className={`${s.tab} ${className}`}
      onClick={(e) => {
        // The face flips on click too; this stops it flipping twice.
        e.stopPropagation();
        flip(!flipped);
      }}
      aria-label={label}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
      </svg>
    </button>
  );
}
