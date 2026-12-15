"use client";

import { Demo } from "@/components/design/component-demo";
import type { ComponentDemo } from "@/lib/components";

export function InteractivePreview({ demo }: { demo: ComponentDemo }) {
  return (
    <div className="library-card__preview-demo" aria-hidden="true">
      <Demo kind={demo} />
    </div>
  );
}