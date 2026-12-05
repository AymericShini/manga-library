import type { FastifyInstance } from "fastify";
import { inGroup } from "../route-groups.ts";

export function registerOwnerGroup(instance: FastifyInstance): void {
  inGroup(instance, "owner");
  instance.addHook("onRequest", async (_request, reply) =>
    reply.code(403).send({ error: "Owner pages are not available yet." }),
  );
  const notReached = async () => ({ error: "Not found." });
  for (const url of ["/manage", "/manage/*", "/api/manage", "/api/manage/*"]) instance.all(url, notReached);
}
