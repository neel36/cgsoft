"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/format";

export function Tooltip({
  content,
  children,
  position = "top",
}: {
  content: string;
  children: ReactNode;
  position?: "top" | "bottom";
}) {
  const [visible, setVisible] = useState(false);

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className={cn(
            "pointer-events-none absolute left-1/2 -translate-x-1/2 z-50 whitespace-nowrap rounded-lg bg-[#111827] dark:bg-[#F8FAFC] px-2.5 py-1 text-[11px] font-medium text-[#F8FAFC] dark:text-[#111827] shadow-md",
            position === "top" ? "bottom-full mb-2" : "top-full mt-2"
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}
