import { headers } from "next/headers";

import { getAuth } from "./auth";

/** The signed-in user, or null. Reads request headers, so call it inside <Suspense>. */
export async function getCurrentUser() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  return session?.user ?? null;
}
