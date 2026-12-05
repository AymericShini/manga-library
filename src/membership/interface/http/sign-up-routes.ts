import type { FastifyInstance } from "fastify";
import { inGroup } from "../../../list/interface/http/route-groups.ts";
import type { AskToJoinResult } from "../../application/ask-to-join.ts";
import type { SignUpInput } from "../../domain/sign-up-request.ts";

export type SignUpRoutesDeps = {
  readonly askToJoin: (input: SignUpInput) => AskToJoinResult;
  readonly publicOrigin: string;
};

function originValues(rawHeaders: readonly string[]): string[] {
  const values: string[] = [];
  for (let index = 0; index < rawHeaders.length; index += 2) {
    if (rawHeaders[index]?.toLowerCase() === "origin") values.push(rawHeaders[index + 1] ?? "");
  }
  return values;
}

export function registerSignUpRoutes(instance: FastifyInstance, deps: SignUpRoutesDeps): void {
  inGroup(instance, "sign-up");
  instance.addHook("onRequest", async (request, reply) => {
    const origins = originValues(request.raw.rawHeaders);
    const mediaType = request.headers["content-type"]?.split(";")[0]?.trim().toLowerCase();
    if (origins.length !== 1 || origins[0] !== deps.publicOrigin || mediaType !== "application/json") {
      return reply.code(403).send({ error: "The request was refused." });
    }
  });
  instance.post("/api/sign-up", { bodyLimit: 4096 }, async (request, reply) => {
    const body: Record<string, unknown> =
      typeof request.body === "object" && request.body !== null && !Array.isArray(request.body)
        ? (request.body as Record<string, unknown>)
        : {};
    const result = deps.askToJoin({ email: body.email, displayName: body.displayName, note: body.note });
    if (result.kind === "invalid") return reply.code(400).send({ errors: result.fields });
    return reply.code(202).send({ status: "received" });
  });
}
