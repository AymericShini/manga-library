# Brief

Answers come from `docs/standards/brief-questions.md`. Revised on 2026-12-05 for the members-only direction (`docs/decisions/0005-members-and-approval.md`).

## Purpose and users

Manga Library is a members-only web app for keeping track of manga. Each member keeps their own list: what they read, where they stopped, and where to continue. It replaces a list kept by hand, where the owner opens each current favorite in turn to look for a new chapter every week.

Members can also share a manga they read as a card on the forum. Other members comment on it, give it a thumbs up, or copy it to their own list, starting from chapter 1.

- **Admin:** the owner of the app. They are a member with their own list, and they approve or refuse requests to join, remove members, and delete forum content. There is one admin, set in the app's settings. They decide whether the app is good enough.
- **Members:** people the admin approved. Each one manages only their own list, and uses the forum.
- **People who ask to join:** they sign in at `/sign-up`, send a request and wait. They see nothing else until the admin approves them.
- **Demo users:** anyone, such as a recruiter, who opens the demo from the login page. They see a list of made-up manga and cannot change anything. Everyone uses the same demo, without an account.

Signed-out people see only the login page, the sign-up page and the demo. There is no public page and no visitor.

It is being built now because the weekly check is still done by hand, with the list kept in a separate file, and because the owner wants to share readings with a small group of friends.

## The one thing it must get right

Nobody sees anything from the app unless they are an approved member, and a member's list is never sent to anyone else.

Only a member can change their own list, and lists are not lost. A shared reading sends only the fields the member saw in its preview. When a member is removed or deletes their account, all their data is deleted and stays deleted, including after a backup is restored.

Problems should show up in tests of the exact server responses for each role (signed out, waiting for approval, refused, member, admin), and in checks of the live site with each role. If someone might see data they should not, the admin takes the app offline right away. It stays offline until it is fixed. The steps for this are written and tested before real data is added.

## Success

- **Smallest useful version:** the admin can do their weekly check from the table, from opening the last-read page to saving the new number, and a second member can join, keep their own list and see nothing of the admin's list.
- **Signal:** the admin completes four weekly checks without using the old list file, and at least one other member shares a reading that someone copies.
- **Later check:** six months after the first release, make a small, real change and record how hard it was.

## Non-goals

The first members-only version does not include:

- Alerts, background checks or requests to manga sites. Alerts are planned for a later phase.
- A public page, visitors, or anything shown to signed-out people other than the login page, the sign-up page and the demo.
- Email notifications. The admin checks the admin page for requests.
- Links, dates or units on forum cards. Reading links stay private to their member.
- Reporting forum content, automatic filters, edit history, private messages, follows or friends.
- More than one admin.
- Sorting by several columns, a "mark as read" button, search, filters or cover images.

It will never host chapters, let people read them in the app, or copy content from manga sites. It links to pages each member chose and does not replace those sites.

## Constraints

- **Deadline:** none. Reliability comes before speed. Screens are written in `docs/ui/` before each slice is built, and each slice builds its page, API, rules and storage together.
- **Cost:** no extra cost. The owner must agree before anything that costs money is chosen. Cloudflare Zero Trust's free plan allows 50 users, and people who only ask to join count too. If the limit gets close, the owner decides before anything changes.
- **Maintenance:** the owner maintains the app with AI help, and reviews every change before it is merged.
- **Platform:** one web app, built with React, TypeScript, Node.js and SQLite. Members use it on a computer or phone. It runs on a self-hosted Linux host behind an outbound tunnel.
- **Sign-in:** Cloudflare Access checks each person's email. The app decides who is a member (`docs/decisions/0005-members-and-approval.md`). The app stores no passwords. The demo has its own read-only database and cannot reach the real one.
- **Import:** a member can import their existing list from a JSON file.
- **Language and accessibility:** the app is in English and meets WCAG 2.2 AA.
- **Legal:** the app now holds other people's personal data, so the GDPR applies. Before the first person other than the owner is approved, the sign-up page shows a privacy notice (what is stored, why, for how long, and how to delete it), and the owner reviews it. This has not had a legal review.

## Stakes tier

Tier 2, because the app will be live, holds several people's data, and a mistake could show one member's list to someone else, let someone change another member's list, lose a list, or keep data that should have been deleted.

If the app is wrong for a day, members could lose track of their reading, or personal data could be exposed. Saved data can be restored from a backup, but changes made after that backup may be lost. Information that has been shown cannot be taken back. Downtime alone does little harm.

## Data and privacy

- **Data held:**
  - for each request to join: the email Cloudflare checked, a display name, an optional note and the date. Until roadmap slice 2 the email is typed by the person and nobody checks it (`docs/decisions/0006-sign-up-before-sign-in.md`);
  - for each member: their email, display name, role and the date they were approved;
  - each member's list: manga, reading links and progress;
  - the forum: shared readings (a copy of name, manga status, my status and last read, plus an optional comment), comments and thumbs up;
  - the admin's email, as a setting.
- **Who sees what:**
  - A member's list, including links, units and dates, is only ever sent to that member.
  - Other members see only display names, shared readings, comments and thumbs up.
  - Emails are shown only to the admin, on the admin page.
  - People waiting for approval see only their own request.
- **Storage:** everything is in one SQLite database on the host. Verified daily backups are kept on the host, and the latest 14 are kept. The host is backed up too. If its backups are stored on the same hardware, one failure could lose everything. Backups are as private as the database. The admin's email is supplied as a setting when the app runs. It is never in the repository, released app or logs.
- **Deletion:**
  - A member can delete their account. The admin can remove a member. Either way, the app deletes their membership, list, shared readings, comments and thumbs up.
  - A person can cancel their own pending request, which deletes it. A refused request keeps only the email, so the person cannot ask again, until the admin forgets it.
  - Deleted data can stay in daily backups for up to 14 days, and in backups of the whole host until they are deleted. Restoring a backup deletes again every member removed after that backup.
- **Demo data:** all demo manga are made up and kept in a separate database. Nothing comes from a member's list.
- **Development:** only made-up data is used. Real lists and member data are never committed, used in tests, put in logs, or sent to a model or other service.
- **Before real data is added:**
  - the live checks for each role, exact responses and caching must pass;
  - a daily backup and a backup of the whole host must both be restored successfully;
  - the restored host stays disconnected from the network until it has re-applied every deletion.

## Shape

- **Main nouns:**
  - Membership: request, member, admin and display name.
  - List: list, manga, name, unit, last read, link, site, my status, manga status, Read on, latest release and favorite.
  - Forum: shared reading, comment, thumbs up and copy.
- **Rules that must always hold:**
  - Only approved members reach any list or forum data. Being allowed by Cloudflare is not enough.
  - A member's list is only ever sent to that member, and only they can change it.
  - A shared reading contains only the name, manga status, my status, last read and the member's comment, as the member confirmed in its preview. A member has at most one shared reading for each manga in their list.
  - Copying a shared reading asks the member first. It adds the manga with last read 1, unit Chapter and a link the member gives, and is refused if the name is already in their list.
  - Removing a member or deleting an account deletes all their data. Restoring a backup re-applies those deletions.
  - The demo shows only made-up data, can never show a member's list, and cannot be changed by anyone who uses it.
  - Opening a link never changes progress. Read on updates automatically only when a higher last-read number is saved with the same unit and the member has not changed the date, or when an edit is undone.
  - An import adds all new manga together or none, and never replaces an existing one. If any item is invalid, it adds nothing and says which items are wrong and why.
  - A change based on an old version never overwrites a newer one.
- **Expected size after one year:** up to 20 members, 500 manga each, 300 shared readings and 3,000 comments. These are test targets, not limits. One import of 1,000 items is also tested.
- **Availability:** there is no downtime target, and no downtime alerts. The admin will follow written recovery steps, which are tested before real data is added. If a change cannot be saved, what the member typed stays on the open page.

## Stack

React, TypeScript, Node.js and SQLite, with versions in `docs/decisions/0001-stack.md`.

## Open questions

| Question | Who decides | By when |
| --- | --- | --- |
| What does the privacy notice say, and does it need a legal review? | Owner | Before the first other member is approved |
| What happens if the 50-user free limit gets close? | Owner | When it reaches 40 |
| Can the required AI review run at no extra cost? If not, which option does the owner approve? | Owner | When the automatic review is set up |
