# DDD rules

Use these for the core domain of tier 1 and tier 2 projects. Supporting CRUD (settings, lists, admin screens) is plain code with no layers or ceremony. Do not split contexts or add aggregates before the domain needs them.

The rules are language-neutral. Examples use a hotel.

## 1. Strategic

1. **One bounded context per module.** Each has its own model, glossary entries and tables. The same word can mean different things in two contexts (a Guest in Reservations is an Occupant in Housekeeping).
2. **Ubiquitous language.** `docs/glossary.md` lists every domain term. Code, tests, issues and UI use the exact term. No synonyms. A new term enters the glossary in the same pull request that uses it.
3. **Contexts talk through contracts.** Pass IDs, domain events or a published interface. Never share tables or import another context's domain internals.
4. **Context map.** `docs/context-map.md` lists the contexts and who depends on whom. Write it when the second context appears, not before.

## 2. Layers and the dependency rule

```
<source root>/<context>/
  domain/           pure code: entities, value objects, aggregates, domain services, events, repository interfaces
  application/      use cases, one file per command or query; owns the transaction
  infrastructure/   database, HTTP clients, queues, model providers, repository implementations
  interface/        routes, UI adapters, input validation (DTOs)
```

Direction: `interface -> application -> domain <- infrastructure`.

- `domain` imports nothing outside `domain`: no framework, ORM, HTTP client, environment variables, system clock or random source. Time and ids are injected (`Clock`, `IdGenerator`), so the domain is deterministic.
- The rule is a sensor, not a guideline, and the sensor is proven by a deliberate violation that makes it fail once.

| Stack      | Sensor                                            |
| ---------- | ------------------------------------------------- |
| Java       | ArchUnit test                                     |
| TypeScript | dependency-cruiser, or ESLint import restrictions |
| Python     | import-linter                                     |

The rule also lists the project's framework and ORM packages as forbidden in `domain`.

## 3. Building blocks

- **Entity.** Has an identity that never changes. Equality by id.
- **Value object.** Immutable, equality by value, validates itself on construction (`DateRange`, `Money`, `RoomNumber`). Use it instead of a bare string or number for any domain concept.
- **Aggregate.** A consistency boundary with one root.
  - Outside code touches only the root, and the root enforces the invariants.
  - Reference other aggregates by id, never by object.
  - Change one aggregate per transaction.
  - Keep it small. If two things do not need to be consistent at the same instant, they are two aggregates.
- **Domain service.** Stateless logic that spans aggregates and fits none of them. Last resort.
- **Domain event.** A past-tense immutable fact (`StayCheckedIn`), raised by the aggregate, handled after the commit.
- **Repository.** Interface in `domain`, one per aggregate, loads and saves the whole aggregate. Implementation in `infrastructure`. It never returns ORM rows.
- **Use case.** Loads, calls the domain, saves, publishes events. It contains no business rules.
- **Read models.** Screens and reports may query the database directly from the `application` layer. They do not go through aggregates.

## 4. Business rules are code and tests

1. Every rule has an id, `R-<CONTEXT>-<NNN>` (for example `R-RES-001`), and one testable sentence in `docs/domain-rules.md`.
2. A rule is enforced inside the aggregate or value object. Never only in a controller, the UI or a database constraint (a constraint may back it up).
3. The test name starts with the rule id: `R-RES-001: rejects two overlapping stays in one room`.
4. Violations throw a typed domain error. The `interface` layer maps it to a response. Never return `false` or an error string.
5. Changing a rule means changing `domain-rules.md`, the test and the code in one pull request.
6. Rule coverage is a sensor: a check script lists rule ids that no test name mentions, and that list must be empty ([testing.md](testing.md)).

## 5. Input

Validate external input at the `interface` layer with a schema validator, then convert it to value objects. The domain never sees raw input.

## 6. AI inside the domain

- Model output is untrusted input. It is a proposal.
- A planner returns a proposal object. A use case runs it through the same domain invariants as human input and returns reasons for any rejection.
- The model never writes to the database directly.
- Model calls live in `infrastructure` behind a port declared in `application`. Tests use a fake port.

## 7. Rules for agents

These are already in the hard rules of [templates/AGENTS.md](templates/AGENTS.md). Change them there.

- Before adding logic, name the aggregate or value object that owns it. If none fits, stop and propose an ADR.
- A new bounded context, aggregate, dependency or layer dependency needs an ADR first.
- Business rules never go in routes, controllers, components or SQL.

## 8. Smells

| Smell                                                        | Fix                                                      |
| ------------------------------------------------------------ | -------------------------------------------------------- |
| Entities with only getters, rules in services (anemic model) | Move the rule into the aggregate                         |
| One huge aggregate                                           | Split on "must these be consistent in the same instant?" |
| Two contexts reading each other's tables                     | Publish an event or an interface                         |
| Repository returns database rows                             | Return domain objects                                    |
| Domain imports a framework                                   | Move it to `infrastructure` behind an interface          |
| Layers for a CRUD list screen                                | Delete the layers                                        |
