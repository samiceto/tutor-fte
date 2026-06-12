"use client";

import { useEffect, useState } from "react";
import { BarChart3, LayoutDashboard, PanelRight, X } from "lucide-react";
import { DashboardPanel } from "@/components/shared/DashboardSidebar";
import { UsagePanel } from "@/components/shared/UsageSidebar";
import { cn } from "@/lib/utils";

type Tab = "dashboard" | "usage";

const TABS: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "usage", label: "AI Usage", icon: BarChart3 },
];

/**
 * Slide-over drawer exposing the dashboard and usage panels on screens where
 * the persistent sidebars are hidden (below xl).
 */
export function MobileStatsDrawer() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>("dashboard");

  // Lock body scroll and close on Escape while open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Open dashboard and usage panel"
        onClick={() => setOpen(true)}
        className="flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground xl:hidden"
      >
        <PanelRight className="size-[18px]" aria-hidden="true" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 xl:hidden" role="dialog" aria-modal="true" aria-label="Dashboard and usage">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-border bg-background shadow-xl"
            onClickCapture={(e) => {
              // Close when a navigation link inside a panel is followed.
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <div className="flex flex-1 gap-1 rounded-lg bg-muted p-1">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTab(id)}
                    aria-pressed={tab === id}
                    className={cn(
                      "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                      tab === id
                        ? "bg-card text-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                aria-label="Close panel"
                onClick={() => setOpen(false)}
                className="flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-[18px]" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              {tab === "dashboard" ? <DashboardPanel /> : <UsagePanel />}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
