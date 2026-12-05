import type { FastifyInstance } from "fastify";
import type { PublicList } from "../../../application/get-public-list.ts";
import { inGroup } from "../route-groups.ts";

export type PublicRoutesDeps = { readonly publicList: () => PublicList; readonly page: string | null };

export function registerPublicRoutes(instance: FastifyInstance, deps: PublicRoutesDeps): void {
  inGroup(instance, "public");
  instance.get("/api/public/list", () => deps.publicList());
  const { page } = deps;
  if (page === null) return;
  for (const url of ["/login", "/sign-up", "/sign-in"]) {
    instance.get(url, (_request, reply) =>
      reply.header("x-robots-tag", "noindex").type("text/html; charset=utf-8").send(page),
    );
  }
}
