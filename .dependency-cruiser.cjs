/** Layer rules from docs/decisions/0001-stack.md and docs/standards/ddd.md. */
module.exports = {
  forbidden: [
    {
      name: "domain-imports-only-domain",
      severity: "error",
      comment: "The domain imports nothing outside itself: no package and no node: module.",
      from: { path: "^src/list/domain/" },
      to: { pathNot: "^src/list/domain/" },
    },
    {
      name: "application-only-domain",
      severity: "error",
      comment: "Use cases import only the domain.",
      from: { path: "^src/list/application/" },
      to: { pathNot: "^src/list/(domain|application)/" },
    },
    {
      name: "infrastructure-not-interface",
      severity: "error",
      comment: "Storage does not import pages, routes, React or Fastify.",
      from: { path: "^src/list/infrastructure/" },
      to: { path: ["^src/list/interface/", "node_modules/(react|react-dom|fastify|@fastify)/"] },
    },
    {
      name: "pages-only-their-own-code",
      severity: "error",
      comment: "Pages use only the API, never the domain, use cases or storage.",
      from: { path: "^src/list/interface/web/" },
      to: {
        path: [
          "^src/list/(domain|application|infrastructure)/",
          "^src/list/interface/http/",
          "node_modules/(fastify|@fastify|zod)/",
          "^node:",
        ],
      },
    },
    {
      name: "routes-not-sqlite",
      severity: "error",
      comment: "Routes call use cases. They never use storage, SQLite or the domain directly.",
      from: { path: "^src/list/interface/http/" },
      to: { path: ["^src/list/infrastructure/", "^src/list/domain/", "^node:sqlite$", "^sqlite$"] },
    },
    { name: "no-cycles", severity: "error", from: {}, to: { circular: true } },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    exclude: { path: "\.test\.ts$" },
    tsConfig: { fileName: "tsconfig.json" },
    tsPreCompilationDeps: true,
    builtInModules: { add: ["node:sqlite"] },
  },
};
