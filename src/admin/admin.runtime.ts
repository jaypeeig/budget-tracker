import { getAuth } from "@/auth/auth";
import { getDb } from "@/db/client";

import { createAdminRepository } from "./admin.repository";
import { createAdminService } from "./admin.service";

/** The real admin service, wired to the database and Better Auth's password hasher. */
export function getAdminService() {
  const auth = getAuth();
  const repository = createAdminRepository(getDb(), async (password) =>
    (await auth.$context).password.hash(password),
  );
  return createAdminService(repository);
}
