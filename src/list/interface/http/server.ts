import { readFileSync } from "node:fs";
import path from "node:path";
import fastifyStatic from "@fastify/static";
import Fastify, { type FastifyInstance, type RouteOptions } from "fastify";
import { registerOwnerGroup } from "./owner/group.ts";
import { registerPublicRoutes } from "./public/routes.ts";
import { inGroup, type RouteGroup } from "./route-groups.ts";
import type { PublicList } from "../../application/get-public-list.ts";
import type { AskToJoinResult } from "../../../membership/application/ask-to-join.ts";
import type { SignUpInput } from "../../../membership/domain/sign-up-request.ts";
import { registerSignUpRoutes } from "../../../membership/interface/http/sign-up-routes.ts";

export type RequestLog = {
  readonly method: string;
  readonly route: string;
  readonly status: number;
  readonly milliseconds: number;
};

export type ServerDeps = {
  readonly publicList: () => PublicList;
  readonly askToJoin: (input: SignUpInput) => AskToJoinResult;
  readonly publicOrigin: string;
  readonly health: () => boolean;
  readonly webRoot: string | null;
  readonly log: (entry: RequestLog) => void;
};

const routesByApp = new WeakMap<FastifyInstance, RouteOptions[]>();

const contentSecurityPolicy =
  "default-src 'self'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self'";

export function buildServer(deps: ServerDeps): FastifyInstance {
  const app = Fastify({ logger: false });
  const page = deps.webRoot === null ? null : readFileSync(path.join(deps.webRoot, "index.html"), "utf8");
  const routes: RouteOptions[] = [];
  routesByApp.set(app, routes);
  app.addHook("onRoute", (route) => {
    routes.push(route);
  });

  app.addHook("onSend", async (request, reply) => {
    reply.header("content-security-policy", contentSecurityPolicy);
    reply.header("x-content-type-options", "nosniff");
    reply.header("referrer-policy", "no-referrer");
    if (!request.url.startsWith("/assets/")) reply.header("cache-control", "no-store");
  });

  app.addHook("onResponse", async (request, reply) => {
    deps.log({
      method: request.method,
      route: request.routeOptions.url ?? "unmatched",
      status: reply.statusCode,
      milliseconds: Math.round(reply.elapsedTime),
    });
  });

  app.setErrorHandler(async (error: { statusCode?: number }, _request, reply) => {
    const status = error.statusCode !== undefined && error.statusCode < 500 ? error.statusCode : 500;
    return reply.code(status).send({ error: status === 500 ? "Something went wrong." : "The request was not valid." });
  });
  app.setNotFoundHandler(async (_request, reply) => reply.code(404).send({ error: "Not found." }));

  app.register(async (system) => {
    inGroup(system, "system");
    system.get("/health", async (_request, reply) =>
      deps.health() ? { status: "ok" } : reply.code(503).send({ status: "unavailable" }),
    );
    if (deps.webRoot !== null) await system.register(fastifyStatic, { root: deps.webRoot });
  });
  app.register((publicGroup, _options, done) => {
    registerPublicRoutes(publicGroup, { publicList: deps.publicList, page });
    done();
  });
  app.register((signUp, _options, done) => {
    registerSignUpRoutes(signUp, { askToJoin: deps.askToJoin, publicOrigin: deps.publicOrigin });
    done();
  });
  app.register((owner, _options, done) => {
    registerOwnerGroup(owner);
    done();
  });

  return app;
}

export function listRoutes(
  app: FastifyInstance,
): readonly { method: string; url: string; group: RouteGroup | "none" }[] {
  return (routesByApp.get(app) ?? []).flatMap((route) =>
    [route.method].flat().map((method) => ({ method, url: route.url, group: route.config?.group ?? "none" })),
  );
}
