"use client";

import { useEffect, type RefObject } from "react";

/**
 * Adopts text typed before React hydrates.
 *
 * The field must be uncontrolled (`defaultValue`, no `value` prop): React then
 * writes nothing during hydration, so a keystroke that lands between the first
 * paint and hydration stays in the DOM instead of being replaced by an empty
 * controlled value. This hook copies that DOM value into state once, on mount,
 * so the send button and clearing logic see the same text the user sees.
 *
 * Programmatic changes (for example clearing after send) must write both the
 * DOM node and the state; see `writeField`.
 */
export function useAdoptTypedText(
  ref: RefObject<HTMLTextAreaElement | HTMLInputElement | null>,
  commit: (text: string) => void,
): void {
  // `commit` is a stable setter, so this runs once after hydration.
  useEffect(() => {
    const field = ref.current;
    if (field && field.value) commit(field.value);
  }, [ref, commit]);
}

/** Writes the same text to the DOM node and to state. */
export function writeField(
  ref: RefObject<HTMLTextAreaElement | HTMLInputElement | null>,
  setValue: (text: string) => void,
  text: string,
): void {
  if (ref.current && ref.current.value !== text) ref.current.value = text;
  setValue(text);
}
