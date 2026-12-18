export const OPEN_EVENT = "ddx-onboarding-open";

/** Opens the onboarding dialog from anywhere without importing its code. */
export function openOnboarding() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(OPEN_EVENT));
}
