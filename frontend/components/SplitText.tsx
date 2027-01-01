"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface SplitTextProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "p" | "span";
  className?: string;
  /** Stagger delay per character in ms (matches opnixlabs.com: 35ms) */
  delay?: number;
  /** Animation duration in seconds (matches opnixlabs.com: 0.8s) */
  duration?: number;
  /** Initial delay before sequence begins in seconds */
  initialDelay?: number;
  /** Optional substring to style with a custom class (e.g. blue highlight) */
  highlightText?: string;
  highlightClassName?: string;
  /** Animate on mount (true) or when scrolled into view (false) */
  animateOnMount?: boolean;
}

const POWER3_OUT: [number, number, number, number] = [0.215, 0.61, 0.355, 1];

export default function SplitText({
  text,
  as = "h1",
  className = "",
  delay = 35,
  duration = 0.8,
  initialDelay = 0,
  highlightText,
  highlightClassName = "text-blue-700",
  animateOnMount = true,
}: SplitTextProps) {
  const shouldReduceMotion = useReducedMotion();

  const words = useMemo(() => {
    const highlightStart = highlightText ? text.indexOf(highlightText) : -1;
    const highlightEnd =
      highlightStart >= 0 && highlightText
        ? highlightStart + highlightText.length
        : -1;

    const result: Array<{
      chars: Array<{ char: string; idx: number; highlighted: boolean }>;
      isBreak?: boolean;
    }> = [];

    let cursor = 0;
    const lines = text.split("\n");
    lines.forEach((line, lineIdx) => {
      const tokens = line.split(/(\s+)/);
      tokens.forEach((token) => {
        if (!token) return;
        if (/^\s+$/.test(token)) {
          cursor += token.length;
          return;
        }
        const chars = Array.from(token).map((char) => {
          const idx = cursor;
          const highlighted = idx >= highlightStart && idx < highlightEnd;
          cursor += 1;
          return { char, idx, highlighted };
        });
        result.push({ chars });
      });
      if (lineIdx < lines.length - 1) {
        result.push({ chars: [], isBreak: true });
        cursor += 1;
      }
    });

    return result;
  }, [text, highlightText]);

  const Tag = as;

  if (shouldReduceMotion) {
    if (highlightText && text.includes(highlightText)) {
      const [before, after] = text.split(highlightText);
      return (
        <Tag className={className}>
          {before}
          <span className={highlightClassName}>{highlightText}</span>
          {after}
        </Tag>
      );
    }
    return <Tag className={className}>{text}</Tag>;
  }

  let charCounter = 0;

  return (
    <Tag
      className={className}
      aria-label={text.replace(/\n/g, " ")}
      style={{ wordWrap: "break-word" }}
    >
      {words.map((word, wordIdx) => {
        if (word.isBreak) {
          return <br key={`br-${wordIdx}`} />;
        }
        return (
          <span
            key={`w-${wordIdx}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-top mr-[0.26em] last:mr-0"
          >
            {word.chars.map((c) => {
              const currentIdx = charCounter++;
              const motionProps = animateOnMount
                ? {
                    initial: { opacity: 0, y: 40 },
                    animate: { opacity: 1, y: 0 },
                  }
                : {
                    initial: { opacity: 0, y: 32 },
                    whileInView: { opacity: 1, y: 0 },
                    viewport: { once: true, amount: 0.4 },
                  };

              return (
                <motion.span
                  key={`c-${c.idx}`}
                  {...motionProps}
                  transition={{
                    duration,
                    delay: initialDelay + (currentIdx * delay) / 1000,
                    ease: POWER3_OUT,
                  }}
                  style={{ willChange: "transform, opacity" }}
                  className={`inline-block ${
                    c.highlighted ? highlightClassName : ""
                  }`}
                >
                  {c.char}
                </motion.span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
