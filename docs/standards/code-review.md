# Code review standard

Review is the bottleneck in AI-assisted work, so it has an order, and machines take everything they can.

## Division of labor

| Machines (before a human looks)                            | Humans                                              |
| ---------------------------------------------------------- | --------------------------------------------------- |
| Types, lint, format, tests, commit lint                    | Does the change match the request and its intent?   |
| Mutation score, coverage, dependency checks                | Is the design right: layers, aggregates, ownership? |
| AI review by a different model: bugs, missing tests, style | Security and data handling                          |
|                                                            | Would I be able to maintain and debug this?         |

If a human finds something a machine could have found, add that check to the harness.

## Review order

1. **Intent.** Read the request, then the pull request description. Does the change do what was asked, and only that?
2. **Design.** Is each piece in its layer ([ddd.md](ddd.md))? Does a rule live in the aggregate that owns it? Is a new abstraction justified by two real uses?
3. **Correctness.** Edge cases, failure paths, concurrency, time zones, empty input.
4. **Tests.** Which code change would make each test fail? Weak assertions or heavy mocking mean the test proves little.
5. **Security and data.** Input validation at the boundary, authorization on the server, secrets, personal data, logging.
6. **Readability.** Names from the glossary, small functions, no dead code.

## Red flags in AI-written diffs

- Files or features nobody asked for
- Tests deleted, skipped or loosened to turn them green
- Broad catch blocks or empty ones that hide errors
- A new dependency, or a copied helper that duplicates one already there
- Configuration, CI or lint rules changed alongside feature code
- Comments that narrate the code instead of explaining a why
- Business rules in routes, components or SQL
- Fake data, hard-coded paths or credentials left in

## Pull request size

Reviewable in one sitting. If the description needs "and", split it. A large AI diff goes back to the author to cut up, not to the reviewer to read.

## Comments

Mark each as `blocking`, `suggestion` or `question`. The author answers every one. A review that approves without reading the diff is a failure of the process, not a courtesy.

## Reviewing as the author

Before requesting review, read your own diff in the pull request view, answer the checklist in [definition-of-done.md](definition-of-done.md), and remove anything you cannot explain.
