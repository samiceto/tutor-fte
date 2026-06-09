import { getServerSession } from "./session-server";
import { mapError, isApiError } from "./api";
import type { ApiError } from "./types";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8000";

export async function serverFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T | ApiError> {
  const userId = await getServerSession();
  const headers: Record<string, string> = {
    "X-API-Key": process.env.BACKEND_API_KEY ?? "changeme",
    "Content-Type": "application/json",
    "X-User-ID": userId ?? "guest",
    ...(options?.headers as Record<string, string> ?? {}),
  };

  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      ...options,
      headers,
      next: { revalidate: 60 },
    });
    if (!res.ok) {
      const text = await res.text();
      return mapError(res.status, text);
    }
    return res.json() as Promise<T>;
  } catch {
    return { type: "backend_unavailable", message: "Could not reach the backend service." };
  }
}

export { isApiError } from "./api";
