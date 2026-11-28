import { headers } from "next/headers";

import { getAuth } from "./auth";

/** The signed-in user, or null. Reads request headers, so call it inside <Suspense>. */
export async function getCurrentUser() {
  // Headers first: during `next build` this defers the work to request time, before the
  // database client is created.
  const requestHeaders = await headers();
  const session = await getAuth().api.getSession({ headers: requestHeaders });
  return session?.user ?? null;
}
