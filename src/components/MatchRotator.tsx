"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Shows one of its slides at a time. They lie on top of each other, so the height never changes. */
export function MatchRotator({ slides, seconds = 5 }: { slides: ReactNode[]; seconds?: number }) {
  const [now, setNow] = useState(0);
  const box = useRef<HTMLSpanElement>(null);
  const count = slides.length;

  useEffect(() => {
    if (count < 2) return;
    const timer = setInterval(() => {
      // Waits while someone is reading it, or the tab is in the background.
      if (!document.hidden && !box.current?.closest("a")?.matches(":hover")) setNow((n) => (n + 1) % count);
    }, seconds * 1000);
    return () => clearInterval(timer);
  }, [count, seconds]);

  return (
    <span ref={box} className="stake-strip-slides">
      {slides.map((slide, i) => (
        <span key={i} className="stake-strip-slide" data-on={i === now % count} aria-hidden={i !== now % count}>
          {slide}
        </span>
      ))}
    </span>
  );
}
