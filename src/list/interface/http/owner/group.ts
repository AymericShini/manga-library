import type { FastifyInstance, FastifyReply } from "fastify";
import { inGroup } from "../route-groups.ts";

export function registerOwnerGroup(instance: FastifyInstance): void {
  inGroup(instance, "owner");
  instance.addHook("onRequest", async (_request, reply) =>
    reply.code(403).send({ error: "Owner pages are not available yet." }),
  );
  const notReached = async (_request: unknown, reply: FastifyReply) => reply.code(404).send({ error: "Not found." });
  for (const url of ["/manage", "/manage/*", "/api/manage", "/api/manage/*"]) instance.all(url, notReached);
}
