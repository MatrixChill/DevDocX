"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import clsx from "clsx";

/**
 * One accessible picker for every important choice in the product.
 *
 * - Desktop: a listbox button with a real `role="listbox"` menu, keyboard
 *   navigation, Escape, focus return, an indicator on the selected option and
 *   internal scroll with vertical flipping when there is no room below.
 * - Small screens and touch: the native `<select>` stays. It is the control the
 *   platform draws best, and it keeps the OS picker on phones.
 * - Forms: one hidden input carries the name, so a GET form still submits the
 *   value without sending it twice.
 */
export type SelectOption = {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
};

type SelectControlProps = {
  /** Form field name. Renders one hidden input with the current value. */
  name?: string;
  /** Accessible name, also used by the native control on small screens. */
  label: string;
  defaultValue?: string;
  value?: string;
  options: SelectOption[];
  onChange?: (value: string) => void;
  className?: string;
  buttonClassName?: string;
  placeholder?: string;
};

export function SelectControl({
  name,
  label,
  defaultValue,
  value,
  options,
  onChange,
  className,
  buttonClassName,
  placeholder,
}: SelectControlProps) {
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = value ?? internal;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() =>
    Math.max(0, options.findIndex((option) => option.value === (value ?? defaultValue ?? options[0]?.value))),
  );
  const [placement, setPlacement] = useState<"below" | "above">("below");
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });
  const base = useId();
  const listId = `${base}-listbox`;
  const firstEnabled = options.findIndex((option) => !option.disabled);
  const selectedIndex = options.findIndex((option) => option.value === current);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  function commit(next: string) {
    if (value === undefined) setInternal(next);
    onChange?.(next);
  }

  function choose(index: number) {
    const option = options[index];
    if (!option || option.disabled) return;
    commit(option.value);
    setActive(index);
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }

  function openMenu(index = selectedIndex >= 0 ? selectedIndex : Math.max(0, firstEnabled)) {
    setActive(Math.max(0, index));
    setOpen(true);
  }

  useLayoutEffect(() => {
    if (!open) return;
    const rect = trigger.current?.getBoundingClientRect();
    if (!rect) return;
    const menuHeight = Math.min(288, options.length * 38 + 10);
    const below = window.innerHeight - rect.bottom;
    setPlacement(below < menuHeight && rect.top > below ? "above" : "below");
    list.current?.focus({ preventScroll: true });
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer, true);
    return () => document.removeEventListener("pointerdown", onPointer, true);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId, open]);

  function step(from: number, direction: 1 | -1) {
    const count = options.length;
    for (let index = 1; index <= count; index += 1) {
      const candidate = (from + direction * index + count) % count;
      if (!options[candidate]?.disabled) return candidate;
    }
    return from;
  }

  function onTriggerKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      openMenu();
    }
  }

  function onListKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    const key = event.key;
    if (key === "Escape") {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    if (key === "Tab") {
      setOpen(false);
      return;
    }
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => step(index, key === "ArrowDown" ? 1 : -1));
      return;
    }
    if (key === "Home" || key === "End") {
      event.preventDefault();
      setActive(Math.max(0, firstEnabled));
      if (key === "End") setActive((index) => step(index, -1));
      return;
    }
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(active);
      return;
    }
    if (key.length === 1 && key !== " ") {
      const now = event.timeStamp;
      typed.current.text = now - typed.current.at > 700 ? key.toLowerCase() : typed.current.text + key.toLowerCase();
      typed.current.at = now;
      const match = options.findIndex(
        (option) => !option.disabled && option.label.toLowerCase().startsWith(typed.current.text),
      );
      if (match >= 0) {
        event.preventDefault();
        setActive(match);
      }
    }
  }

  return (
    <div ref={root} className={clsx("relative", className)}>
      {name && <input type="hidden" name={name} value={current} />}

      {/* Phones keep the platform picker: better touch targets and no custom menu. */}
      <select
        className="ddx-select-native sm:hidden"
        aria-label={label}
        value={current}
        onChange={(event) => commit(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>

      <div className="hidden sm:block">
        <button
          ref={trigger}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          /* The visible text is the chosen value, so the name includes it.
             A bare label here fails `label-content-name-mismatch` in Axe. */
          aria-label={selected ? `${label}: ${selected.label}` : label}
          onClick={() => (open ? setOpen(false) : openMenu())}
          onKeyDown={onTriggerKeyDown}
          className={clsx(
            "flex min-h-9 w-full items-center justify-between gap-2 rounded-md border border-line bg-surface px-2.5 text-left text-[calc(12.5px*var(--ts))] text-fg outline-none transition hover:border-line-strong focus-visible:border-accent/60",
            open && "border-accent/50",
            buttonClassName,
          )}
        >
          <span className="truncate">{selected?.label ?? placeholder ?? ""}</span>
          <ChevronDown size={14} className={clsx("shrink-0 text-fg-faint transition", open && "rotate-180")} />
        </button>

        {open && (
          <ul
            ref={list}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-label={label}
            aria-activedescendant={`${listId}-${active}`}
            onKeyDown={onListKeyDown}
            className={clsx(
              "ddx-select-menu absolute z-50 max-h-72 w-full min-w-[11rem] overflow-y-auto rounded-lg border border-line p-1 shadow-2xl outline-none",
              placement === "above" ? "bottom-full mb-1" : "top-full mt-1",
            )}
          >
            {options.map((option, index) => {
              const isSelected = option.value === current;
              return (
                <li
                  key={option.value}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={option.disabled || undefined}
                  data-active={index === active ? "true" : undefined}
                  onMouseEnter={() => {
                    if (!option.disabled) setActive(index);
                  }}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(index)}
                  className={clsx(
                    "flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-[calc(12.5px*var(--ts))]",
                    option.disabled
                      ? "cursor-not-allowed text-fg-faint opacity-60"
                      : "text-fg-muted hover:bg-surface-2 hover:text-fg",
                    index === active && !option.disabled && "bg-accent/10 text-fg",
                    isSelected && "text-accent",
                  )}
                >
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.hint && (
                    <span className="hidden max-w-[45%] truncate text-[calc(11px*var(--ts))] text-fg-faint md:block">
                      {option.hint}
                    </span>
                  )}
                  {isSelected && <Check size={13} className="shrink-0 text-accent" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
