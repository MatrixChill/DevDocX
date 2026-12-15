import type { ReactNode } from "react";
import { SecurityNav } from "@/components/security-nav";
import "./security.css";

export default function SecurityLayout({ children }: { children: ReactNode }) {
  return (
    <div className="sec-shell">
      <div className="sec-subnav-wrap">
        <div className="mx-auto max-w-[1120px] px-5">
          <SecurityNav />
        </div>
      </div>
      {children}
    </div>
  );
}
