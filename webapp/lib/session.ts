const COOKIE_NAME = "tutor_user_id";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function getClientSession(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${COOKIE_NAME}=`));
  return match ? match.split("=")[1] : null;
}

export function setSession(userId: string): void {
  document.cookie = `${COOKIE_NAME}=${userId}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
}
