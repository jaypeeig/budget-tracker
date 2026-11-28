import { NextResponse } from "next/server";

import { createAdminController } from "@/admin/admin.controller";
import { getAdminService } from "@/admin/admin.runtime";
import { getCurrentUser } from "@/auth/auth.session";

export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/users/[id]">) {
  const [actor, { id }, body] = await Promise.all([
    getCurrentUser(),
    params,
    request.json().catch(() => undefined),
  ]);
  const { status, body: responseBody } = await createAdminController(getAdminService()).handle({
    actor,
    userId: id,
    body,
  });
  return NextResponse.json(responseBody, { status });
}
