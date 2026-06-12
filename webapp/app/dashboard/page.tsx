import { redirect } from "next/navigation";

// The dashboard now lives in the persistent left sidebar on every route.
export default function DashboardPage() {
  redirect("/");
}
