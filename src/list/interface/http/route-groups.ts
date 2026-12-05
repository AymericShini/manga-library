import type { FastifyInstance } from "fastify";

export type RouteGroup = "public" | "demo" | "owner" | "sign-up" | "system";

declare module "fastify" {
  interface FastifyContextConfig {
    group?: RouteGroup;
  }
}

export function inGroup(instance: FastifyInstance, group: RouteGroup): void {
  instance.addHook("onRoute", (route) => {
    route.config = { ...route.config, group };
  });
}
