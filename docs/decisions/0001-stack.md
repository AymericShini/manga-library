# 0001. Build one Node.js app with React, Fastify and SQLite

Date: 2026-12-01
Status: accepted

## Context

The owner chose React, TypeScript, Node.js and SQLite, self-hosted with Docker. This decision chooses the versions, the other tools and the layout. The main constraints are:

- The list is small: about 500 manga and 100 visitors a week. Only one person changes it.
- Reliability matters more than speed, and nothing may add a cost without the owner's agreement.
- The project is tier 2: mutation tests on the domain layer, secret scanning, and database changes that can be undone or have tested steps for going back.
- Every owner route needs the same access check, and a test must be able to find a route without it.
- Development is on Windows. The host's processor is not known yet, so every tool must work on x86-64 and ARM64 Linux.

Versions were checked on 2026-12-01. Releases at least 21 days old are preferred, unless a newer one fixes a security problem. On that day, npm listed no known security advisories for the exact npm versions below, including the fallback. That check did not cover the packages they depend on, Node.js or the Docker image. The chosen Node.js release is marked as a security release. This check was repeated with the same result on 2026-12-02, when this decision was accepted. Nothing has been installed yet.

## Decision

Build one app in one repository. One Node.js process serves both the pages and the API. Each slice builds its pages, API, rules and storage together, and pages never use fake data or fake endpoints.

### Tools

Each version links to its source.

| Purpose | Tool and version | Released |
| --- | --- | --- |
| Runtime | Node.js [26.13.1](https://nodejs.org/dist/index.json) (LTS, [supported until 2029-04-30](https://github.com/nodejs/Release)) | 2026-11-10 |
| Pages | react [19.3.1](https://www.npmjs.com/package/react/v/19.3.1) and react-dom [19.3.1](https://www.npmjs.com/package/react-dom/v/19.3.1) | 2026-10-14 |
| Language | typescript [6.0.3](https://www.npmjs.com/package/typescript/v/6.0.3) | 2026-04-16 |
| Package manager | npm [11.20.0](https://nodejs.org/dist/index.json), included with Node.js 26.13.1, with a lockfile | 2026-11-10 (with Node.js) |
| Page build | vite [8.3.7](https://www.npmjs.com/package/vite/v/8.3.7) and @vitejs/plugin-react [6.3.0](https://www.npmjs.com/package/@vitejs/plugin-react/v/6.3.0) | 2026-11-09 |
| Server build | `tsc`, included with TypeScript | 2026-04-16 |
| Server | fastify [5.12.8](https://www.npmjs.com/package/fastify/v/5.12.8) | 2026-11-02 |
| Built pages | @fastify/static [10.1.10](https://www.npmjs.com/package/@fastify/static/v/10.1.10) | 2026-11-04 |
| Database | SQLite through [`node:sqlite`](https://nodejs.org/docs/latest-v26.x/api/sqlite.html), included with Node.js 26.13.1 | 2026-11-10 (with Node.js) |
| Database changes | Numbered SQL files, each with an undo file or written steps for going back, run by the app's own code | Not a package |
| Input validation | zod [4.6.7](https://www.npmjs.com/package/zod/v/4.6.7) | 2026-10-12 |
| Access token checks | jose [6.2.17](https://www.npmjs.com/package/jose/v/6.2.17) | 2026-11-09 |
| Unit and SQLite tests | vitest [5.1.0](https://www.npmjs.com/package/vitest/v/5.1.0) | 2026-11-02 |
| Browser tests | @playwright/test [1.65.0](https://www.npmjs.com/package/@playwright/test/v/1.65.0) | 2026-11-05 |
| Accessibility tests | @axe-core/playwright [4.14.0](https://www.npmjs.com/package/@axe-core/playwright/v/4.14.0) | 2026-10-15 |
| Mutation tests | @stryker-mutator/core [10.1.1](https://www.npmjs.com/package/@stryker-mutator/core/v/10.1.1) and @stryker-mutator/vitest-runner [10.1.1](https://www.npmjs.com/package/@stryker-mutator/vitest-runner/v/10.1.1) | 2026-10-23 |
| Architecture check | dependency-cruiser [18.7.2](https://www.npmjs.com/package/dependency-cruiser/v/18.7.2) | 2026-11-02 |
| Lint | eslint [10.14.0](https://www.npmjs.com/package/eslint/v/10.14.0) | 2026-10-30 |
| TypeScript lint rules | typescript-eslint [8.72.2](https://www.npmjs.com/package/typescript-eslint/v/8.72.2) | 2026-11-09 |
| Format | prettier [3.9.10](https://www.npmjs.com/package/prettier/v/3.9.10) | 2026-10-10 |
| Docker image | [`node:26.13.1-trixie-slim`](https://hub.docker.com/_/node), run as its non-root `node` user and pinned by digest in C1 | Last updated 2026-11-24 |
| CI | Standard GitHub-hosted Linux runners, x64 and arm64 ([free for public repositories](https://docs.github.com/en/billing/concepts/product-billing/github-actions)) | A service with no fixed version |

B6 chooses the UI library. C1 pins matching type packages, such as the types for Node.js and React, using the same version rules.

**Other support dates:**

- [Vite](https://vite.dev/releases) 8.3 gets important fixes and security patches, while 8.4 gets regular fixes. [Vitest](https://vitest.dev/releases) 5.1 gets regular fixes. Neither page gives an end date. Support depends on later releases, so both need regular updates.
- [Fastify](https://fastify.dev/docs/latest/Reference/LTS/) 5 and [ESLint](https://eslint.org/version-support/) 10 are current, and their end dates are not set.
- No end date was recorded for the other packages. Their support pages were not all checked.

### Layout

```text
src/
  main.ts            starts the app and connects the parts; contains no rules
  list/
    domain/          Domain: the manga and list rules
    application/     Use cases
    infrastructure/  Storage: all SQLite code
    interface/
      http/          Server: HTTP routes
      web/           Pages: React
```

- `domain` imports nothing outside itself. `application` can import `domain`, but not React, HTTP or SQLite code.
- `infrastructure` does not import React or HTTP code. `interface/http` contains no SQL or second copy of the rules. `interface/web` does not import storage code.
- `dependency-cruiser` checks the import rules. Tests and reviews check the rest, such as rules written a second time.

### Data and hosting

- The app runs in one Docker container on a self-hosted Linux host behind an outbound tunnel. The host can run the daily backup.
- The owner's SQLite file is on a persistent local disk outside the container. Only one copy of the app runs at a time.
- The demo has its own read-only SQLite file, made when the app is built (see `0004-owner-access.md`).
- The app makes and checks a backup before each database change. If a change fails, the app does not start with a partly changed database.
- Every database change has a tested way to undo it. If undoing it would lose data, the steps for going back are written and tested instead.
- **Docker is not needed on the development computer.** The app and tests run directly on Node.js with real, temporary SQLite files. From D7, GitHub Actions builds and tests the production container for every pull request. Container problems take longer to investigate this way. Installing Docker for development is a new decision for the owner.

### Accounts

| Account | Purpose | Cost | Sign in |
| --- | --- | --- | --- |
| GitHub | Code, pull requests and CI | Free for this public repository with standard runners | Already set up in A2 |
| Cloudflare | Owner access and hosting connection | No extra cost is allowed. Confirm the free plan and its user limit before setup. If it would cost money, stop and ask the owner. | E1 |
| AI review model | Automatic reviews of pull requests. The app itself uses no model. | Not chosen or priced yet. D8 compares the options. Nothing paid is used without the owner's agreement. | D8 |

No npm or Docker Hub account is planned, because their packages and images are public. The deployment plan decides how the image reaches the host. If that needs another account, it is added here first. Secrets are never written in this repository.

## Options considered

- **Node.js 26.13.1 (chosen):** active LTS, supported for a year longer than 24. **24.22.3** (2026-11-10) is in maintenance until 2028-04-30. Both are security releases. 26.14.0 and 24.23.0 were one day old and are not marked as security releases.
- **React 19.3.1 (chosen):** npm's latest release. No newer stable version was available to compare.
- **TypeScript 6.0.3 (chosen):** **7.0.2** (2026-07-08) is newer, but typescript-eslint 8.72.2 needs `>=4.8.4 <6.1.0` ([issue](https://github.com/typescript-eslint/typescript-eslint/issues/12518)), and dependency-cruiser 18.7.2 lists `<7.0.0`.
- **npm (chosen):** has a lockfile and comes with Node.js. **pnpm 12.19.0** (2026-11-10) would be another tool to install and update.
- **Vite and `tsc` (chosen):** Vite provides a React development server, and `tsc` keeps the server build simple. **esbuild 0.28.2** (2026-08-08) could build both, but we would have to set up more of the page development tools ourselves. Vite 8.4.0 was too new.
- **Fastify (chosen):** one [access hook](https://fastify.dev/docs/latest/Reference/Hooks/) can cover every route in a group. An `onRoute` hook, added at the root before any routes, lets a test list them all. **Hono 4.13.17** (2026-11-07) also needs @hono/node-server 2.1.6. **Express 5.3.0** (2026-10-09) was the other option. Fastify's route groups and route list fit the access test best. This comes from comparing documentation, not from trying all three.
- **@fastify/static 10.1.10 (chosen):** its [README](https://github.com/fastify/fastify-static#compatibility) says versions 8 and later work with Fastify 5. Version 11.0.0 is newer, but less than 21 days old. Serving the files with our own code would mean maintaining more security-sensitive code.
- **`node:sqlite` (chosen):** has transactions, a read-only option and online backup, with no extra package to build. Its [stability is 1.2, release candidate](https://nodejs.org/docs/latest-v26.x/api/sqlite.html), so it can still change. **better-sqlite3 13.0.3** (2026-08-05) is the fallback. It includes ready-made binaries, but other projects report that it sometimes tries to compile on Windows.
- **Our own database change files (chosen):** there are few changes, and the app must also make a backup and stop safely if one fails. **Umzug 3.8.3** (2026-05-01) [supports undo](https://github.com/sequelize/umzug), but has five direct dependencies. We would still need to write its `node:sqlite` storage, backups and failure handling. The cost of our choice is that we must test and maintain the code that runs the changes.
- **Zod (chosen):** widely used, with no runtime dependencies. **Valibot 1.5.0** (2026-09-09) is smaller in the browser, but these checks run on the server.
- **jose (chosen):** used in Cloudflare's own [example](https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/), and can use test signing keys. **aws-jwt-verify 5.2.1** (2026-06-05) is mainly for AWS Cognito.
- **Vitest (chosen):** works with Vite, and Stryker has a runner for it. The **Node.js test runner** needs no package, but does not fit this Vite and Stryker setup as well.
- **Playwright and axe (chosen):** test complete journeys through the real app and include accessibility checks. **Vitest browser mode** is a better fit for testing individual components.
- **Stryker (chosen):** can test selected files in pull requests and the whole domain layer every night. No comparable maintained tool for TypeScript was found, but the search was limited. **Writing mutations by hand** was rejected because it would be slow and easy to miss cases.
- **dependency-cruiser (chosen):** checks the whole import graph, and `docs/standards/ddd.md` names it. **eslint-plugin-boundaries 7.4.2** (2026-11-05) would check boundaries as part of linting.
- **ESLint, typescript-eslint and Prettier (chosen):** typescript-eslint can use TypeScript's types to find mistakes such as unhandled promises. **Biome 2.6.6** (2026-11-06) is one faster tool, but its type-aware checks were not tested.
- **`node:26.13.1-trixie-slim` (chosen):** an official image for amd64 and arm64/v8. The **`26.13.1-alpine`** image is smaller, but uses a different C library (musl). **`26.13.1-bookworm-slim`** uses an older Debian release.
- **Standard GitHub runners (chosen):** **larger runners** cost money, even for public repositories.
- **One app and process (chosen):** **separate apps for the pages and API** would add another deployment and more access settings, with no benefit for a list this small.

The licenses recorded for the chosen packages are MIT or Apache-2.0, except @axe-core/playwright. It uses MPL-2.0 and is only used for tests. The licenses of packages they bring in have not been checked.

## Consequences

- **Easier:** there is one app to run, update and protect. The database needs no separate server or extra package, and the domain layer depends on no tools.
- **Harder:** only one copy of the app can run at a time. `node:sqlite` can still change, Vite and Vitest need regular updates, and TypeScript 7 must wait. We maintain the code that runs database changes.

**Check in C1, on Windows:**

1. **All packages:** check again for security fixes to Node.js, the Docker image and every package. After the first install, run `npm audit` on the full lockfile and check the licenses. Ask the owner about any license that is not MIT, Apache-2.0 or another similar license.
2. **Fastify on Node.js 26:** Fastify 5's support table lists Node.js 20 and 22, but not 24 or 26. Test routes, access hooks, headers and static files. If anything fails, the owner chooses another supported Node.js or server version, and this decision is updated first. Moving to Node.js 24 would not solve the missing support listing.
3. **`node:sqlite`:** test transactions, refused writes in read-only mode, online backup while data changes, and restore. If it fails, check that better-sqlite3 installs on Windows without build tools, then update this decision before using it. All SQLite code stays in `infrastructure`, so the rules do not change.
4. **The tools together:** test TypeScript 6.0.3 with every tool that uses it. Test Stryker 10.1.1 with Vitest 5.1.0, both on selected files and on the whole domain layer. If anything fails, use a settled version that works and update this decision. Replacing a tool needs the owner's agreement. The extra requirements of @vitejs/plugin-react 6.3.0 are all optional.
5. **Route list:** check that it includes static files and automatic HEAD routes. If not, serve the pages another way that a test can check, with the same access check on every owner route.

**Check in D7, when CI is set up and before any feature slice:** repeat checks 2 and 3 on x64 and arm64 Linux. Then build and run the production Docker image as a non-root user on both. For checks 2 and 3, follow the same steps if one fails. If the image fails, fix it or choose another one before continuing, and update this decision. Rebuild and update the image when security fixes are released.

**Revisit:**

- when `node:sqlite` becomes stable or changes in a way that affects the app;
- when typescript-eslint and dependency-cruiser support TypeScript 7;
- before Node.js 26 goes into maintenance on 2027-10-20;
- before phase 3, when accounts may change how many people use the app.
