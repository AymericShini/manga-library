# Roadmap

Phase 1 is built in the slices below, in this order. Slices 1 to 21 are each one pull request. Slice 22 is the step where the owner's real list is added, after the app goes online. Rule ids come from `docs/domain-rules.md`. Screens are described in `docs/ui/`.

## Gates

- **Setup before slice 1:** the project setup is finished and checked. This includes the checks at the first install and when CI is set up in `docs/decisions/0001-stack.md`, and the code that runs database changes, with a backup before each change and a tested undo. Rule coverage, mutation tests on the domain layer, and accessibility checks for every page run from the start.
- **Whole slices:** each slice that adds or changes a page showing or saving list data includes the page, API, rules and SQLite storage it needs. Pages never use fake data or fake endpoints.
- **Reference path:** during setup, one path goes through the real page, API and SQLite database. It reads the new list, which is empty and private, and shows `There is no public list here.` It sends no list data. It is not a slice.
- **Container checks:** once CI is set up, before slice 1, GitHub Actions builds and tests the production container on every pull request, with made-up data. Slices 17 and 18 add its backup and restore checks.
- **Access and demo tests:** each slice writes the tests in `docs/decisions/0004-owner-access.md` for the parts it builds.
- **Owner access first:** slice 2 must pass its access tests before any other management feature is built. The live access checks come after the app goes online.
- **Sharing:** slice 14 must pass its exact response tests before slice 15 makes it possible to publish the list. Until then, the list stays private outside tests.
- **Demo:** slice 21 must pass its tests that demo responses come only from the demo database, and that nobody can change demo data, before it is merged.
- **Going online:** the app goes online after slices 1 to 21 are merged and before slice 22. Before that, all automated checks pass, including the privacy, access, import, backup and restore tests, sign-up requests have a privacy notice, a way to delete one and a limit on how many can be sent (ADR 0005), and the steps for taking the app offline and recovering it are written. Until the app goes online, nothing is reachable from the internet.
- **Made-up data only:** only made-up data is used before slice 22.
- **Before real data:** slice 22 needs the live checks of owner access, public responses, caching and restore. Restoring a daily backup and the whole host must both be tested. The restored host stays disconnected from the network until its list is private, and a test copy stays disconnected until it is deleted. The steps for taking the app offline and recovering it must also be tested.

## Phase 1 slices

1. Anyone opens the login page and asks to join at `/sign-up`, and the request is saved. **Sign in** shows that sign-in opens soon. Rules: R-MEM-001, R-MEM-002, R-MEM-003, R-MEM-004. Screens: `docs/ui/login.md`, `docs/ui/sign-up.md`.
2. Only the owner can open the management page, then the owner adds a manga and sees it in the table. Rules: R-LIST-001, R-LIST-002, R-LIST-003, R-LIST-004, R-LIST-014, R-LIST-025, R-LIST-026. Screens: `docs/ui/manga-form.md`, `docs/ui/management.md`.
3. The owner opens the last-read link. Rules: R-LIST-005, R-LIST-006. Screens: `docs/ui/management.md`.
4. The owner edits a manga, and Read on follows its rules. Rules: R-LIST-001, R-LIST-002, R-LIST-003, R-LIST-004, R-LIST-007, R-LIST-008, R-LIST-009, R-LIST-017, R-LIST-026. Screens: `docs/ui/manga-form.md`.
5. The owner keeps what they typed when a save fails, conflicts or their sign-in expires, and the page updates when another device changes the list. Rules: R-LIST-017. Screens: `docs/ui/manga-form.md`, `docs/ui/management.md`.
6. The owner undoes an edit. Rules: R-LIST-008, R-LIST-017, R-LIST-018. Screens: `docs/ui/management.md`.
7. The owner marks or unmarks a favorite. Rules: R-LIST-017. Screens: `docs/ui/management.md`.
8. The owner deletes a manga. Rules: R-LIST-017. Screens: `docs/ui/management.md`.
9. The owner sorts by one column and chooses which status comes first. Not set is always last and cannot be chosen first. Rules: none; the status orders are in `docs/glossary.md`. Screens: `docs/ui/management.md`.
10. The owner shows or hides columns. Rules: none. Screens: `docs/ui/management.md`.
11. The owner uses the table as cards on a phone. Rules: none. Screens: `docs/ui/management.md`.
12. The owner makes a manga public or private, and can undo it. Rules: R-LIST-017, R-LIST-019. Screens: `docs/ui/sharing.md`, `docs/ui/management.md`.
13. The owner previews the shared manga. The preview shows the manga that would be shared, and whether visitors can see them now. Rules: R-LIST-010, R-LIST-011. Screens: `docs/ui/sharing.md`.
14. Visitors see only the shared manga. Gate: sharing. Rules: R-LIST-010, R-LIST-011, R-LIST-024. Screens: `docs/ui/public.md`.
15. The owner publishes the list after confirming what will be shared, or makes it private. Gate: sharing. Rules: R-LIST-012, R-LIST-013, R-LIST-022. Screens: `docs/ui/sharing.md`.
16. Visitors sort the shared manga, use cards on a phone, and see changes without reloading. Rules: R-LIST-011. Screens: `docs/ui/public.md`.
17. Daily backups are made, checked and kept without the owner having to do anything. Includes keeping the latest 14, reporting a failed or missing backup to the maintainer outside the app, and the container's backup check. Rules: none. Screens: none; nothing is shown in the app.
18. The owner can restore a backup, and the list is private. Includes the container's restore check. Rules: R-LIST-020. Screens: none; it is an operating procedure.
19. The owner previews an import and sees every problem. Rules: R-LIST-015, R-LIST-016, R-LIST-021, R-LIST-027. Screens: `docs/ui/import.md`.
20. The owner imports every new manga or none. Includes the test with 1,000 items. Rules: R-LIST-015, R-LIST-016, R-LIST-021, R-LIST-023. Screens: `docs/ui/import.md`.
21. Anyone can try a read-only demo with made-up manga from the login page. Adds **Try the demo** and the demo described in `docs/decisions/0004-owner-access.md`. Gate: demo. Rules: none of its own; the demo list follows every list rule. Screens: `docs/ui/demo.md`, `docs/ui/login.md`.
22. The owner adds their real list after the live checks pass. Gates: going online, before real data. Rules: none. Screens: `docs/ui/import.md`, `docs/ui/sharing.md`.

## Later phases

- **Phase 2:** alerts when a followed manga may have a new chapter.
- **Phase 3:** accounts, sharing between users and discussion.
