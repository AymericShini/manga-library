import path from "node:path";
import fastifyStatic from "@fastify/static";
import Fastify from "fastify";

const app = Fastify({ logger: true });
await app.register(fastifyStatic, { root: path.resolve("dist/web") });
await app.listen({ host: "127.0.0.1", port: 3000 });
