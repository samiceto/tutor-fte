import { Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UpgradeButton } from "@/components/premium/UpgradeButton";

interface PremiumGateProps {
  featureName: string;
}

export function PremiumGate({ featureName }: PremiumGateProps) {
  return (
    <Card className="border-amber-200 bg-amber-50 text-center">
      <CardHeader>
        <div className="mb-2 flex justify-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-amber-100">
            <Lock className="size-6 text-amber-600" aria-hidden="true" />
          </span>
        </div>
        <CardTitle className="text-amber-900">Premium Feature</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-amber-800">
          <strong>{featureName}</strong> is available to premium subscribers.
        </p>
        <UpgradeButton />
        <p className="text-xs text-amber-700">
          Demo mode: premium is granted for 10 minutes, then reverts to free automatically.
        </p>
      </CardContent>
    </Card>
  );
}
