"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

type TextField = HTMLInputElement | HTMLTextAreaElement;

/** No-op on the server, before paint in the browser. */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Keeps text typed before React hydrated.
 *
 * A controlled field is rendered by the server with its initial value. Typing
 * during the hydration window changes only the DOM, and React then writes the
 * initial state back over it — the text is gone. Rendering the field
 * uncontrolled (`defaultValue` + ref) keeps that text, because React does not
 * overwrite an uncontrolled value during hydration. State would then lag behind
 * the screen, so once, after mount, the DOM value is adopted into state.
 *
 * Both halves are needed: without the first the text is erased, and without the
 * second the derived result ignores what the user can actually see.
 */
export function usePreHydrationValue<T extends TextField>(
  initialValue: string,
  onChange: (value: string) => void,
) {
  const ref = useRef<T>(null);
  const initial = useRef(initialValue);
  // Captured once: the mount effect only needs the first callback, and the
  // alternatives (setState) are stable across renders.
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    const element = ref.current;
    if (element && element.value !== initial.current) onChangeRef.current(element.value);
    // Mount only, and only refs are read: the DOM is the source of truth for
    // characters typed before hydration.
  }, []);

  return ref;
}

/**
 * The same guarantee for a `<textarea>`.
 *
 * A textarea's `defaultValue` is its child text node, and hydrating that node
 * into a field the user already typed in produced concatenated text (the typed
 * value followed by the server value). The server therefore renders an empty
 * textarea and this layout effect seeds it from the initial value before paint —
 * or adopts what the user typed, which takes precedence.
 *
 * These tools compute their result in the browser anyway; without JavaScript
 * they do not work, so the empty server value is not a regression in function.
 */
export function usePreHydrationTextArea(initialValue: string, onChange: (value: string) => void) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const initial = useRef(initialValue);
  const onChangeRef = useRef(onChange);
  const seeded = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Someone typed while the page was still hydrating: that wins, always.
    if (element.value !== "" && element.value !== initial.current) {
      onChangeRef.current(element.value);
      return;
    }
    // Seed the example only when nobody is interacting. A field that is already
    // focused is being typed into right now, so writing the example there would
    // mix two texts (and did, with an automated fill at the hydration boundary).
    if (!seeded.current && element.value === "" && document.activeElement !== element) {
      seeded.current = true;
      element.value = initial.current;
    }
  }, []);

  return ref;
}
