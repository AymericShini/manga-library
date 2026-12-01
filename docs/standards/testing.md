# Testing standard

AI-written tests are the weakest link in an AI-assisted workflow: they pass, and they prove nothing. These rules exist to keep tests able to fail.

## Rules

1. **Failing test first.** Write the test, run it, and see it fail for the expected reason before writing the code. A test that never failed has not been shown to test anything.
2. **Bug fix = regression test first.** Reproduce the bug as a failing test, then fix it.
3. **Test behavior, not implementation.** Assert on outputs and effects. Do not assert that a mock was called.
4. **Name tests by behavior.** Domain tests start with the rule id (`R-RES-001: ...`). See [ddd.md](ddd.md).
5. **Deterministic.** No real clock, network, randomness or test-order dependence. Inject them.
6. **Do not mock what you own.** Use an in-memory fake of a port for use-case tests. Use the real database engine for repository tests: in Docker when it needs a server, or a temporary file when it does not (SQLite).
7. **One reason to fail.** One behavior per test. "And" in the name means two tests.
8. **A human reads every assertion** in AI-written tests, and asks what code change would make it fail.

## Levels

| Level       | Scope                                                        | Count | Speed        |
| ----------- | ------------------------------------------------------------ | ----- | ------------ |
| Unit        | Domain objects and use cases with fakes                      | Many  | Milliseconds |
| Integration | Repositories and adapters against a real database or service | Some  | Seconds      |
| End to end  | Critical user journeys in a browser (Playwright)             | A few | Slow         |

## Sensors on the tests themselves

- **Rule coverage:** every rule id in `docs/domain-rules.md` appears in at least one test name, checked by a script ([ddd.md](ddd.md)).
- **Coverage** is a smell detector, not a goal. Report it, set a floor per project in `AGENTS.md`, and never write a test only to move the number.
- **Mutation testing** (tier 2) on the domain layer: incremental on pull requests, full run nightly. Surviving mutants mean weak tests.

Each of these sensors, like every other one, is shown to fail once on a deliberate violation before it is trusted.

## LLM features

Model output is not deterministic, so it is not unit-tested for exact text.

- Keep an eval set in the repository: inputs, expected properties, and a scoring method.
- Unit-test everything around the model with a fake: prompt building, output parsing, validation, fallbacks.
- Gate changes to prompts or models on the eval score. Record the score and the cost per run.
