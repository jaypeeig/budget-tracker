import { decideAdminAccess } from "@/auth/auth.access";
import {
  InvalidRequestError,
  NotAuthorizedError,
  toErrorResponse,
  type ErrorBody,
} from "@/errors/app-error";

import type { AdminService } from "./admin.service";
import type { AdminActor, AdminAction, AdminUser } from "./admin.types";

export type AdminResponse = { status: number; body: { ok: true; user: AdminUser } | ErrorBody };

function parseAction(body: unknown): AdminAction {
  if (typeof body !== "object" || body === null)
    throw new InvalidRequestError("the body must be a JSON object");
  const { action, password } = body as Record<string, unknown>;
  switch (action) {
    case "approve":
    case "disable":
    case "enable":
      return { action };
    case "set-password":
      if (typeof password !== "string") {
        throw new InvalidRequestError("set-password needs a password", { field: "password" });
      }
      return { action, password };
    default:
      throw new InvalidRequestError("action must be approve, disable, enable or set-password", {
        field: "action",
      });
  }
}

export function createAdminController(service: AdminService) {
  return {
    async handle(input: {
      actor: AdminActor | null;
      userId: string;
      body: unknown;
    }): Promise<AdminResponse> {
      try {
        if (!decideAdminAccess(input.actor).allowed) throw new NotAuthorizedError();
        const command = parseAction(input.body);
        const user = await run(service, command, input.userId);
        return { status: 200, body: { ok: true, user } };
      } catch (error) {
        return toErrorResponse(error);
      }
    },
  };
}

function run(service: AdminService, command: AdminAction, userId: string) {
  switch (command.action) {
    case "approve":
      return service.approve(userId);
    case "disable":
      return service.disable(userId);
    case "enable":
      return service.enable(userId);
    case "set-password":
      return service.setPassword(userId, command.password);
  }
}
