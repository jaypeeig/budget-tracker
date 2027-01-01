import { NextResponse } from "next/server";

import { createAccountsController } from "@/accounts/accounts.controller";
import { getAccountsService } from "@/accounts/accounts.runtime";
import { getCurrentUser } from "@/auth/auth.session";

export async function GET() {
  const actor = await getCurrentUser();
  const { status, body } = await createAccountsController(getAccountsService()).list({ actor });
  return NextResponse.json(body, { status });
}

export async function POST(request: Request) {
  const [actor, body] = await Promise.all([
    getCurrentUser(),
    request.json().catch(() => undefined),
  ]);
  const response = await createAccountsController(getAccountsService()).create({ actor, body });
  return NextResponse.json(response.body, { status: response.status });
}
