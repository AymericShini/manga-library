# Commit standard

Format: `type(scope): description`

## Types

| Type       | Use                                                 |
| ---------- | --------------------------------------------------- |
| `feat`     | New feature or capability                           |
| `fix`      | Bug fix                                             |
| `refactor` | Restructure only, no feature or fix                 |
| `style`    | CSS, formatting, whitespace, no logic change        |
| `docs`     | AGENTS.md, README, standards, ADRs, inline comments |
| `test`     | Adding or fixing tests                              |
| `chore`    | Dependencies, config, tooling, CI                   |

A project may add types in its own config (for example `phase` for milestone completion). The shared set stays these seven.

## Rules

- Description: lowercase first letter, no trailing period, imperative mood ("add", not "added"). Proper nouns later in the line keep their case (`import MARC records into the Catalogue`).
- Header: at most 72 characters.
- Scope: preferred, kebab-case, names the subsystem or context (`api`, `loans`, `catalogue`). A missing scope is a warning, not an error.
- Body: only when the why is not obvious. Blank line before it, lines at most 100 characters.
- Breaking change: `!` after the scope (`feat(api)!: rename job_id to id`), explained in a `BREAKING CHANGE:` footer.
- Trailers: AI-authored commits end with the `Co-Authored-By` line the tool provides.
- One logical change per commit. For code, that is one function or one task, small enough to read in one sitting; code and its tests go together. Generated code (scaffolds, lockfiles) is a commit of its own, never mixed with written code. No "wip" or "fix stuff" on a branch that will be reviewed.

Examples:

```
feat(loans): show overdue loans first
fix(loans): reject a return date before the loan date
refactor(catalogue): extract shelf mark value object
chore: bump spring boot to 4.2.1, update lockfile
```

## Branches and pull requests

- `main` changes only through a pull request. Never commit on `main` or push to it. The only exception is a new repository: its first commit, and the first push that creates `main`.
- One branch per slice or purpose, started from an up-to-date `main` and named `<type>/<short-description>`, for example `feat/room-list`.
- One pull request per branch, into `main`, small enough to review as a whole. If it has two purposes or is too big to review in one go, split it before opening it.
- If a branch needs another one that isn't merged yet, open one pull request at a time. After each merge, update the next branch on `main` before opening its pull request.
- A human reviews the whole pull request and merges it. An agent never merges, approves or turns on auto-merge.
- Delete the branch after it is merged.
- Squash-merge. The pull request title becomes the commit header, so it follows the same format.
- The description links the request (`closes #12`) and fills the pull request template.

## Enforcement

Three layers, one config ([commitlint.config.mjs](commitlint/commitlint.config.mjs)):

1. **Local hook.** Copy `commitlint/` to `.githooks/` in the project, then run `git config core.hooksPath .githooks`. On a new clone run it again. The hook needs Node, even in a Java or Python project. Bump the pinned `@commitlint/cli` version deliberately.
2. **CI on the commits** of a pull request:

```yaml
- uses: actions/checkout@v4
  with: { fetch-depth: 0 }
- run: >
    npx --yes @commitlint/cli@21.2.4 --config .githooks/commitlint.config.mjs
    --from ${{ github.event.pull_request.base.sha }} --to ${{ github.event.pull_request.head.sha }}
```

3. **CI on the pull request title**, passed through an environment variable so a crafted title cannot inject shell:

```yaml
- env:
    PR_TITLE: ${{ github.event.pull_request.title }}
  run: printf '%s\n' "$PR_TITLE" | npx --yes @commitlint/cli@21.2.4 --config .githooks/commitlint.config.mjs
```

The hook can be skipped with `--no-verify`, so CI is the real gate.
