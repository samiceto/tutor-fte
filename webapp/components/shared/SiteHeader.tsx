import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { MobileStatsDrawer } from "@/components/shared/MobileStatsDrawer";
import { UpgradeButton } from "@/components/premium/UpgradeButton";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <nav className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 transition-opacity hover:opacity-80">
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <GraduationCap className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-sm font-semibold tracking-tight text-foreground">Cloud-Native Python</span>
            <span className="hidden text-xs text-muted-foreground sm:block">Course Companion</span>
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          {/* On lg+ the upgrade button lives in the dashboard sidebar. */}
          <UpgradeButton compact size="sm" className="lg:hidden" />
          <ThemeToggle />
          <MobileStatsDrawer />
        </div>
      </nav>
    </header>
  );
}
