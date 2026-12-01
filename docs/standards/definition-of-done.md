# Definition of done

A change merges only when every item is true. Items marked (T2) apply to tier 2 projects only; tiers are defined in [ai-usage.md](ai-usage.md#stakes-tiers).

## Behavior

- [ ] Every acceptance criterion in the request has a test that passes
- [ ] A failing test existed before the code (name it in the pull request)
- [ ] New or changed rules are in `docs/domain-rules.md`, each with a test named by its id
- [ ] New domain terms are in `docs/glossary.md`

## Sensors

- [ ] The project's check command passes locally: types, lint, format, tests
- [ ] The change is on its own branch, and its pull request into `main` can be reviewed as a whole
- [ ] CI is green on the pull request
- [ ] Commits and the pull request title pass commit lint ([commits.md](commits.md))
- [ ] Mutation score on changed domain code is acceptable (T2)

## Review

- [ ] The diff is limited to the request: no unrequested files, no drive-by refactors
- [ ] A different model reviewed it, and each finding is fixed or answered
- [ ] A human read every line and can explain it ([code-review.md](code-review.md))
- [ ] No test was deleted or weakened without a stated reason

## Safety

- [ ] No secrets, tokens or personal data in the diff, logs or fixtures
- [ ] New dependencies are justified in the pull request and have an owner and a license check
- [ ] Data migrations are reversible, or the rollback is written down (T2)
- [ ] Permissions are checked server-side for every new action

## Knowledge

- [ ] An ADR exists for any new bounded context, aggregate, dependency, layer dependency or architecture choice
- [ ] README or `AGENTS.md` updated if commands or structure changed
- [ ] If the AI made a repeatable mistake, a guide or a sensor was added
- [ ] For a runtime LLM feature: eval score and cost per call recorded
