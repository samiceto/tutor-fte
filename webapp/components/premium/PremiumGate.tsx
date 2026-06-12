import { Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UpgradeButton } from "@/components/premium/UpgradeButton";

interface PremiumGateProps {
  featureName: string;
}

export function PremiumGate({ featureName }: PremiumGateProps) {
  return (
    <Card className="border-amber-200 bg-amber-50 text-center dark:border-amber-900/60 dark:bg-amber-950/30">
      <CardHeader>
        <div className="mb-2 flex justify-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950/60">
            <Lock className="size-6 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </span>
        </div>
        <CardTitle className="text-amber-900 dark:text-amber-200">Premium Feature</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-amber-800 dark:text-amber-200/90">
          <strong>{featureName}</strong> is available to premium subscribers.
        </p>
        <UpgradeButton />
        <p className="text-xs text-amber-700 dark:text-amber-300/80">
          Demo mode: premium is granted for 10 minutes, then reverts to free automatically.
        </p>
      </CardContent>
    </Card>
  );
}
