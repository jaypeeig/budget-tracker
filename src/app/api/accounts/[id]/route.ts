import { NextResponse } from "next/server";

import { createAccountsController } from "@/accounts/accounts.controller";
import { getAccountsService } from "@/accounts/accounts.runtime";
import { getCurrentUser } from "@/auth/auth.session";

export async function PUT(request: Request, { params }: RouteContext<"/api/accounts/[id]">) {
  const [actor, { id }, body] = await Promise.all([
    getCurrentUser(),
    params,
    request.json().catch(() => undefined),
  ]);
  const response = await createAccountsController(getAccountsService()).update({ actor, id, body });
  return NextResponse.json(response.body, { status: response.status });
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/accounts/[id]">) {
  const [actor, { id }] = await Promise.all([getCurrentUser(), params]);
  const response = await createAccountsController(getAccountsService()).remove({ actor, id });
  return NextResponse.json(response.body, { status: response.status });
}
