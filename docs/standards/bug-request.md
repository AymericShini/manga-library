# How to write a bug report and its fix

The fields live in [github/ISSUE_TEMPLATE/bug.yml](github/ISSUE_TEMPLATE/bug.yml); this page says how to fill them and what the fix must contain.

## The test of a good report

Someone who has never seen the bug can reproduce it in a few minutes, and can tell what "fixed" looks like.

## Writing the report

1. **Title:** the symptom, with where it happens. "Checkout date accepts a date before check-in", not "Date bug".
2. **Expected versus observed.** Two separate statements. Link the rule id or acceptance criterion that is violated when there is one.
3. **Steps to reproduce.** Numbered, minimal, starting from a known state. Include the exact input.
4. **Environment.** Commit or version, browser or runtime, data set. Not "latest".
5. **Evidence.** Error text, logs, a screenshot. Remove secrets and personal data first.
6. **Severity.**

| Level | Meaning                                          |
| ----- | ------------------------------------------------ |
| S1    | Data loss, security problem or outage            |
| S2    | A core flow is broken and there is no workaround |
| S3    | Broken, but a workaround exists                  |
| S4    | Cosmetic                                         |

7. **Hypothesis (optional).** If you suspect a cause, label it as a hypothesis. Do not let it replace the observed behavior.

## What the fix must contain

1. **Reproduce first.** A failing test that shows the bug, run and seen to fail, before any fix.
2. **Fix the cause.** Find the responsible layer or rule. Do not patch the symptom where it shows up.
3. **Regression test stays.** The same test passes after the fix and remains in the suite. A domain bug usually reveals a missing or wrong rule: update `docs/domain-rules.md`.
4. **Narrow diff.** Only the fix and its test. Refactors and drive-by changes go in separate pull requests.
5. **Sweep.** Search for the same pattern elsewhere and note the result in the pull request.
6. **Explain the cause** in the pull request in two or three sentences. If an AI wrote the fix and you cannot explain the cause, it does not merge.
7. **Commit** as `fix(scope): ...` ([commits.md](commits.md)).

## Checklist before opening

- [ ] Expected and observed are separate
- [ ] Reproduction is numbered and minimal
- [ ] Environment names a commit or version
- [ ] Severity chosen
- [ ] No secrets or personal data in the evidence
