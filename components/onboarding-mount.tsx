"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { OPEN_EVENT } from "@/lib/onboarding-events";

const Onboarding = dynamic(() => import("@/components/onboarding").then((mod) => mod.Onboarding), {
  ssr: false,
});

/**
 * Keeps the onboarding dialog out of the initial bundle. The first open event
 * mounts the dialog already open, so the click is never lost while loading.
 */
export function OnboardingMount() {
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    const onOpen = () => setRequested(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  return requested ? <Onboarding autoOpen /> : null;
}
