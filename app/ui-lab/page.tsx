import { FileExplorerDemo } from "@/components/ui-lab/file-explorer";
import { CodeEditorDemo } from "@/components/ui-lab/code-editor";
import { TerminalDemo } from "@/components/ui-lab/terminal";
import { LiquidDockDemo } from "@/components/ui-lab/liquid-dock";
import { WorkflowBuilderDemo } from "@/components/ui-lab/workflow-builder";
import { ObservabilityDashboardDemo } from "@/components/ui-lab/observability-dashboard";
import { AiInterfaceDemo } from "@/components/ui-lab/ai-interface";

export default function UiLabPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-6">
      <h1 className="text-[calc(22px*var(--ts))] font-semibold">UI Lab</h1>
      <p className="mt-1 text-[calc(13px*var(--ts))] text-fg-muted">
        Componentes complexos com estado real: explorador de ficheiros, editor de código, terminal educativo e dock Liquid Glass.
      </p>
      <div className="mt-6 grid gap-6">
        <FileExplorerDemo />
        <CodeEditorDemo />
        <TerminalDemo />
        <LiquidDockDemo />
        <WorkflowBuilderDemo />
        <ObservabilityDashboardDemo />
        <AiInterfaceDemo />
      </div>
    </main>
  );
}
