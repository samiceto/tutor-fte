import { redirect } from "next/navigation";
import { DollarSign, Activity, Cpu } from "lucide-react";
import { serverFetch, isApiError } from "@/lib/api-server";
import { getServerSession } from "@/lib/session-server";
import { UsageTable } from "@/components/admin/UsageTable";
import { StatCard } from "@/components/shared/StatCard";
import { ErrorMessage } from "@/components/shared/ErrorMessage";
import type { UsageResponse, ApiError } from "@/lib/types";

export default async function AdminPage() {
  const userId = await getServerSession();
  if (!userId) {
    redirect("/");
  }

  const data = await serverFetch<UsageResponse>(`/premium/usage/${userId}`);

  if (isApiError(data)) {
    if ((data as ApiError).type === "premium_required") {
      redirect("/dashboard");
    }
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-semibold tracking-tight">AI Usage</h1>
        <ErrorMessage error={data as ApiError} />
      </div>
    );
  }

  const usage = data as UsageResponse;
  const totalCalls = usage.records.length;
  const totalTokens = usage.records.reduce(
    (sum, r) => sum + r.prompt_tokens + r.completion_tokens,
    0
  );

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold tracking-tight">AI Usage</h1>
        <p className="text-sm text-muted-foreground">
          Premium AI call history, token consumption, and estimated cost for your account.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Cost"
          value={`$${usage.total_cost_usd.toFixed(4)}`}
          hint="Estimated, all features"
          icon={DollarSign}
          accent="green"
        />
        <StatCard
          label="AI Calls"
          value={totalCalls}
          hint="Assessments & learning paths"
          icon={Activity}
          accent="indigo"
        />
        <StatCard
          label="Tokens Used"
          value={totalTokens.toLocaleString()}
          hint="Prompt + completion"
          icon={Cpu}
          accent="violet"
        />
      </section>

      <UsageTable usage={usage} />
    </div>
  );
}
