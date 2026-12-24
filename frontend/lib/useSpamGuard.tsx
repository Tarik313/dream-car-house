"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Hidden trap value and time spent on the form; checked in backend/core/spam_guard.py. */
export interface SpamGuardFields {
  subject_line: string;
  form_ms: number;
}

/** `active` is when the form becomes visible (for forms inside a modal). */
export function useSpamGuard(active = true) {
  const trapRef = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    if (active) openedAt.current = performance.now();
  }, [active]);

  const readSpamGuard = (): SpamGuardFields => ({
    subject_line: trapRef.current?.value ?? "",
    form_ms: Math.round(performance.now() - openedAt.current),
  });

  return { trapRef, readSpamGuard };
}

/** A text field people never see or reach with the keyboard, but form bots fill in. */
export function SpamTrap({ trapRef }: { trapRef: RefObject<HTMLInputElement | null> }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        width: "1px",
        height: "1px",
        overflow: "hidden",
        clipPath: "inset(50%)",
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      <input
        ref={trapRef}
        type="text"
        name="subject_line"
        tabIndex={-1}
        autoComplete="off"
        data-1p-ignore=""
        data-lpignore="true"
        defaultValue=""
      />
    </div>
  );
}
