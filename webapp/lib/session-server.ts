import { cookies } from "next/headers";

const COOKIE_NAME = "tutor_user_id";

export async function getServerSession(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value ?? null;
}
