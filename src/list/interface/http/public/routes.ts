import type { FastifyInstance } from "fastify";
import type { PublicList } from "../../../application/get-public-list.ts";
import { inGroup } from "../route-groups.ts";

export function registerPublicRoutes(instance: FastifyInstance, publicList: () => PublicList): void {
  inGroup(instance, "public");
  instance.get("/api/public/list", async () => publicList());
}
