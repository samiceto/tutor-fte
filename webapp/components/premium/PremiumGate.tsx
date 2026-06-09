import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";

interface PremiumGateProps {
  featureName: string;
}

export function PremiumGate({ featureName }: PremiumGateProps) {
  return (
    <Card className="border-amber-200 bg-amber-50 text-center">
      <CardHeader>
        <div className="flex justify-center mb-2">
          <Lock className="h-8 w-8 text-amber-500" />
        </div>
        <CardTitle className="text-amber-800">Premium Feature</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-amber-700">
          <strong>{featureName}</strong> is available to premium subscribers only.
        </p>
        <p className="text-sm text-amber-600">
          Contact your administrator to upgrade your account and unlock this content.
        </p>
        <Button variant="outline" className="border-amber-400 text-amber-800 hover:bg-amber-100">
          Upgrade to Premium
        </Button>
      </CardContent>
    </Card>
  );
}
