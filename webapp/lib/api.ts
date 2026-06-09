import type { ApiError } from "./types";

const BACKEND_URL = "/api/backend";

export function mapError(status: number, text: string): ApiError {
  if (status === 403) return { type: "premium_required", message: "Premium subscription required." };
  if (status === 404) return { type: "not_found", message: "Resource not found." };
  if (status === 503) return { type: "llm_unavailable", message: "AI service temporarily unavailable. Please retry." };
  if (status === 422) return { type: "validation_error", message: text || "Validation error." };
  return { type: "backend_unavailable", message: "Service unavailable. Please try again later." };
}

export async function clientFetch<T>(
  path: string,
  userId: string,
  options?: RequestInit
): Promise<T | ApiError> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-User-ID": userId,
    ...(options?.headers as Record<string, string> ?? {}),
  };

  try {
    const res = await fetch(`${BACKEND_URL}${path}`, {
      ...options,
      headers,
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

export function isApiError(val: unknown): val is ApiError {
  return typeof val === "object" && val !== null && "type" in val;
}
