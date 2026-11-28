import { NextResponse } from "next/server";

import { createLoginController } from "@/login/login.controller";
import { createInMemoryUserRepository, parseUsers } from "@/login/login.repository";
import { createLoginService } from "@/login/login.service";

const controller = createLoginController(
  createLoginService(createInMemoryUserRepository(parseUsers(process.env.LOGIN_USERS))),
);

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => undefined);
  const { status, body: responseBody } = await controller.handle(body);
  return NextResponse.json(responseBody, { status });
}
