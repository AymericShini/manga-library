# Roadmap

The members-only app (`docs/decisions/0005-members-and-approval.md`) is built in the slices below, in this order. Slices 1 to 25 are each one pull request. Slice 26 is the step where real lists and members are added, after the app goes online. Rule ids come from `docs/domain-rules.md`, and ids not there yet come from ADR 0005. Screens are described in `docs/ui/`.

Reordered on 2026-12-05 for the members-only direction. The old public-page and list-sharing slices (old 12 to 16) are dropped. Old slices 2 to 11 and 17 to 22 keep their content, with new numbers.

## Gates

- **Screens first:** before a slice is built, its screen files in `docs/ui/` are written and agreed, and new mockup views exist for any new screen. The slice still builds its page, API, rules and storage together. Pages never use fake data or fake endpoints.
- **Setup before slice 1:** done. It covers the project setup, CI, the container checks, rule coverage, mutation tests and accessibility checks.
- **Access tests:** each slice writes the tests in ADR 0004 and ADR 0005 for the parts it builds.
- **Membership first:** slices 1 to 4 must pass their access tests for every role before any other list or forum feature is built.
- **Forum privacy:** slice 15 must pass its exact response tests (R-FORUM-001, and no email in any member or forum response) before slices 16 to 19 are built.
- **Deletion:** slice 20 must pass its tests that removal deletes every row of the member in every context, before slices 21 and 22. Slice 22 must pass its test that a restore re-applies the deletion log.
- **Demo:** slice 25 must pass its tests that demo responses come only from the demo database, and that nobody can change demo data, before it is merged.
- **Going online:** the app goes online after slices 1 to 25 are merged and before slice 26. Before that:
  - all automated checks pass, including the access, privacy, deletion, import, backup and restore tests;
  - the steps for taking the app offline and recovering it are written.

  Until then, nothing is reachable from the internet.
- **Made-up data only:** only made-up data is used before slice 26.
- **Before real data:** slice 26 needs:
  - the live checks of every role, the Cloudflare Access paths and bypasses, exact responses, caching and restore;
  - a tested restore of a daily backup and of the whole host;
  - the reviewed privacy notice.

  The restored host stays disconnected from the network until it has re-applied the deletion log.

## Slices

### Membership

1. **Built, waiting for merge** (pull request #10). The login page with **Sign in** and **Ask to join**, and a first `/sign-up` where the person types their email and the request is saved (ADR 0006). `/sign-in` says that sign-in opens soon. Starts the Membership context and its sign-up route group. Rules: R-MEM-002, R-MEM-003, R-MEM-008, R-MEM-009. Screens: `docs/ui/login.md`, `docs/ui/sign-up-typed-email.md`. The owner-only list page and the Cloudflare Access token check, first built for this slice, were moved out on 2026-12-05 and are kept on the local branch `backup/owner-access-full`.
2. A person asks to join at `/sign-up`, sees that their request was sent, and can cancel it. A refused person sees that they were not approved. Adds the Cloudflare Access token check from ADR 0004 (taken from `backup/owner-access-full`) and moves `/sign-up` behind it: the email comes from the token, the email field and R-MEM-008 go away, and requests saved with a typed email are deleted. Rules: R-MEM-002 (adds unique names), R-MEM-003 (adds refused records), R-MEM-009. Screens: `docs/ui/sign-up.md`, `docs/ui/sign-up-confirmation.md`, `docs/ui/login.md`.
3. The admin approves or refuses requests, and forgets refusals, on `/admin/requests`. Adds the admin route group and the `ADMIN_EMAIL` setting. The admin is a member from the start. Rules: R-MEM-004, R-MEM-005. Screens: `docs/ui/admin-requests.md`.
4. Approved members open their own list. Gate: membership first. The server accepts approved members instead of the owner's email, and every list route loads only the requesting member's list.
   - Removes the public page, `/api/public`, the visitor role, visibility, and the rules ADR 0005 retires (R-LIST-010 to 015, 019, 020, 022 and 024), with their tests and their ids in `scripts/rule-coverage-pending.txt`.
   - Updates `AGENTS.md` (the reference path and the visitors rule), `management.md`, `manga-form.md`, `import.md` and `demo.md`, and deletes `public.md` and `sharing.md`.
   - Adds the member top bar.

   Rules: R-MEM-001. Screens: `docs/ui/management.md`, `docs/ui/sign-up-confirmation.md` (welcome notice).

### A member's list

5. A member adds a manga and sees it in the table. Rules: R-LIST-001, R-LIST-002, R-LIST-003, R-LIST-004, R-LIST-025, R-LIST-026. Screens: `docs/ui/manga-form.md`, `docs/ui/management.md`.
6. A member opens the last-read link. Rules: R-LIST-005, R-LIST-006. Screens: `docs/ui/management.md`.
7. A member edits a manga, and Read on follows its rules. Rules: R-LIST-001, R-LIST-002, R-LIST-003, R-LIST-004, R-LIST-007, R-LIST-008, R-LIST-009, R-LIST-017, R-LIST-026. Screens: `docs/ui/manga-form.md`.
8. A member keeps what they typed when a save fails, conflicts or their sign-in expires, and the page updates when another device changes the list. Rules: R-LIST-017. Screens: `docs/ui/manga-form.md`, `docs/ui/management.md`.
9. A member undoes an edit. Rules: R-LIST-008, R-LIST-017, R-LIST-018. Screens: `docs/ui/management.md`.
10. A member marks or unmarks a favorite. Rules: R-LIST-017. Screens: `docs/ui/management.md`.
11. A member deletes a manga. Rules: R-LIST-017. Screens: `docs/ui/management.md`, `docs/ui/shared-reading.md` (the note when it is shared).
12. A member sorts by one column and chooses which status comes first. Not set is always last and cannot be chosen first. Rules: none; the status orders are in `docs/glossary.md`. Screens: `docs/ui/management.md`.
13. A member shows or hides columns. Rules: none. Screens: `docs/ui/management.md`.
14. A member uses the table as cards on a phone. Rules: none. Screens: `docs/ui/management.md`.

### Forum

15. A member shares a manga after confirming its preview, and members see it on the forum. Starts the Forum context. Gate: forum privacy. Rules: R-FORUM-001, R-FORUM-002, R-FORUM-003. Screens: `docs/ui/shared-reading.md`, `docs/ui/forum.md`.
16. Members comment on a shared reading, and edit or delete their own comments. Rules: R-FORUM-005. Screens: `docs/ui/forum.md`.
17. Members give and take back a thumbs up. Rules: R-FORUM-004. Screens: `docs/ui/forum.md`.
18. A member copies a shared reading to their own list, after confirming it and giving a link. Rules: R-FORUM-006, R-LIST-001, R-LIST-004. Screens: `docs/ui/forum.md`.
19. A member updates or deletes their own shared reading, and the admin deletes any shared reading or comment. Rules: R-FORUM-002, R-FORUM-005. Screens: `docs/ui/shared-reading.md`, `docs/ui/forum.md`.

### Leaving, backups and import

20. The admin removes a member, and a member deletes their own account. All their data is deleted in every context, and an interrupted deletion finishes when the app starts. Gate: deletion. Rules: R-MEM-005, R-MEM-006. Screens: `docs/ui/admin-requests.md`, `docs/ui/account.md`.
21. Daily backups are made, checked and kept without anyone having to do anything. Includes keeping the latest 14, reporting a failed or missing backup to the maintainer outside the app, and the container's backup check. Rules: none. Screens: none; nothing is shown in the app.
22. The admin can restore a backup, and every member in the deletion log is deleted again before the app accepts requests. Includes the container's restore check. Gate: deletion. Rules: R-MEM-007. Screens: none; it is an operating procedure.
23. A member previews an import and sees every problem. Rules: R-LIST-016, R-LIST-021, R-LIST-027. Screens: `docs/ui/import.md`.
24. A member imports every new manga or none. Includes the test with 1,000 items. Rules: R-LIST-016, R-LIST-021, R-LIST-023. Screens: `docs/ui/import.md`.

### Demo and going online

25. Anyone can try a read-only demo with made-up manga from the login page. Adds **Try the demo** and the demo described in ADR 0004. The demo has a list only, with no forum or membership. Gate: demo. Rules: none of its own; the demo list follows every list rule. Screens: `docs/ui/demo.md`, `docs/ui/login.md`.
26. The admin adds their real list and approves the first members after the live checks pass. Gates: going online, before real data. Rules: none. Screens: `docs/ui/import.md`, `docs/ui/sign-up.md` (the reviewed privacy notice).

## Later phases

- Alerts when a followed manga may have a new chapter.
- Reporting forum content, if the group grows.
