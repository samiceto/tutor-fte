"use client";

import { toast } from "sonner";
import { Crown, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/context/SessionContext";
import { cn } from "@/lib/utils";

function formatRemaining(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface UpgradeButtonProps {
  className?: string;
  size?: "sm" | "default";
  /** Short labels + auto width — used in the mobile header. */
  compact?: boolean;
}

export function UpgradeButton({ className, size = "default", compact = false }: UpgradeButtonProps) {
  const { userId, userTier, premiumSecondsRemaining, premiumUsed, upgrading, upgrade } = useSession();

  if (!userId) return null;

  const isPremium = userTier === "premium";
  const width = compact ? "w-auto" : "w-full";

  const handleUpgrade = async () => {
    const ok = await upgrade();
    if (ok) {
      toast.success("Premium unlocked for 10 minutes", {
        description: "Enjoy assessments and the adaptive learning path. Reverts to free automatically.",
      });
      // Reload so server-rendered premium content unlocks app-wide.
      setTimeout(() => window.location.reload(), 600);
    } else {
      toast.error("Premium trial already used", {
        description: "The one-time demo upgrade has already been used for this account.",
      });
    }
  };

  // Currently premium: show the live countdown (disabled).
  if (isPremium) {
    return (
      <Button
        size={size}
        disabled
        className={cn(width, "cursor-not-allowed bg-amber-500 text-white hover:bg-amber-500", className)}
      >
        <Crown className="size-4" aria-hidden="true" />
        {compact
          ? premiumSecondsRemaining > 0
            ? formatRemaining(premiumSecondsRemaining)
            : "Premium"
          : premiumSecondsRemaining > 0
            ? `Premium active · ${formatRemaining(premiumSecondsRemaining)} left`
            : "Premium active"}
      </Button>
    );
  }

  // Trial already used and expired: permanently disabled.
  if (premiumUsed) {
    return (
      <Button
        size={size}
        disabled
        variant="outline"
        className={cn(width, "cursor-not-allowed text-muted-foreground", className)}
      >
        <Lock className="size-4" aria-hidden="true" />
        {compact ? "Trial used" : "Premium trial used"}
      </Button>
    );
  }

  return (
    <Button
      size={size}
      onClick={handleUpgrade}
      disabled={upgrading}
      className={cn(width, "bg-amber-500 text-white hover:bg-amber-600", className)}
    >
      {upgrading ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          {compact ? "Upgrading…" : "Upgrading…"}
        </>
      ) : compact ? (
        <>
          <Crown className="size-4" aria-hidden="true" />
          Upgrade
        </>
      ) : (
        <>
          <Crown className="size-4" aria-hidden="true" />
          Upgrade to Premium <span className="font-normal opacity-80">(demo · 10 min)</span>
        </>
      )}
    </Button>
  );
}
