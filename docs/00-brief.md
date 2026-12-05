# Brief

Answers come from `docs/standards/brief-questions.md`.

## Purpose and users

Manga Library is a web app for keeping track of manga. It shows what its owner reads, where they stopped, and where to continue. It replaces a list kept by hand, where the owner opens each current favorite in turn to look for a new chapter. This takes manual work every week. The owner can also choose which manga to share on a public page.

- **Owner:** one person, who manages the whole list. They decide whether the app is good enough. This app is for real use, and it also has a separate read-only demo.
- **Visitors:** friends and occasional visitors, who can only read what the owner shares. They do not have accounts.
- **Demo users:** anyone, such as a recruiter, who opens the demo from the login page. They see the management table with made-up manga, and cannot change anything. Everyone uses the same demo, without a password or account.

It is being built now because the weekly check is still done by hand, with the list kept in a separate file.

## The one thing it must get right

A private manga is never sent to a visitor.

Only the owner can change the list, and the list is not lost.

Problems should show up in the owner's preview of the public page, tests of the exact server responses, and checks of the live site while signed out. If private information might be visible, the owner takes the app offline right away. It stays offline until it is fixed. The steps for this are written and tested before real data is added.

## Success

- **Smallest useful version:** the owner can do their weekly check from the table, from opening the last-read page to saving the new number.
- **Signal:** the owner completes four weekly checks without using the old list file. There is no target for how long a check takes.
- **Later check:** six months after the first release, make a small, real change and record how hard it was.

## Non-goals

Phase 1 does not include:

- Alerts, background checks or requests to manga sites. Alerts are planned for phase 2.
- User accounts, friends, comments, recommendations between users, or more than one real list. The demo is not a user account. Accounts and community features are planned for phase 3.
- Sorting by several columns.
- A "mark as read" button.
- Search, filters or cover images.

It will never host chapters, let people read them in the app, or copy content from manga sites. It links to pages the owner chose and does not replace those sites.

## Constraints

- **Deadline:** none. Reliability comes before speed.
- **Cost:** no extra cost. The owner must agree before anything that costs money is chosen. There is no set limit on AI usage or weekly hours.
- **Maintenance:** the owner maintains the app with AI help, and reviews every change before it is merged.
- **Platform:** one web app, built with React, TypeScript, Node.js and SQLite. Both the owner and visitors can use it on a computer or phone. It runs on a self-hosted Linux host behind an outbound tunnel.
- **Owner access:** until accounts exist, Cloudflare Access protects the real management pages, and the server accepts only the owner. Anyone can open the demo. It has its own read-only database and cannot reach the real one.
- **Import:** the app must import the owner's existing list from a JSON file.
- **Language and accessibility:** the app is in English and meets WCAG 2.2 AA.
- **Legal:** no specific legal requirement has been identified. This has not had a legal review. Reading links are never public. The rules for other people's data and for discussions are reviewed before phase 3.

## Stakes tier

Tier 2, because the app will be live and public, and a mistake could expose private information, let someone else change the list, or lose it. Tier 2 applies from phase 1.

If the app is wrong for a day, the owner could lose track of their reading, or private information could be exposed. Saved data can be restored from a backup, but changes made after that backup may be lost. Information that has been shared cannot be taken back. Downtime alone does little harm.

## Data and privacy

- **Data held:** the owner's reading activity, reading links, private manga and, in the app's settings, the owner's email. Phase 1 stores no visitor accounts. Sign-up requests store the email, display name and optional note that a person types (`docs/decisions/0005-sign-up-requests.md`). Before the app goes online, it needs a privacy notice, a way to delete a request and a limit on requests.
- **Public data:** only a shared manga's name, last-read number, my status, manga status and whether it is a favorite. Units, links, sites, dates, private manga and how many manga are private are never public.
- **Storage:** the list is in a SQLite database on the host. Verified daily backups are kept on the host, and the latest 14 are kept. The host is backed up too. If its backups are stored on the same hardware, one failure could lose everything. Backups are as private as the database. The owner's email is supplied as a setting when the app runs. It is never in the repository, released app or logs.
- **Deletion:** data is kept until the owner deletes it. A deleted manga can stay in older daily backups and backups of the whole host until they are deleted.
- **Demo data:** all demo manga are made up and kept in a separate database. Nothing comes from the owner's list.
- **Development:** only made-up data is used. The real list is never committed, used in tests, put in logs, or sent to a model or other service.
- **Before real data is added:** the live checks for owner access, the exact public responses and caching must pass, and both a daily backup and a backup of the whole host must be restored successfully. The restored host stays disconnected from the network until its list is private.

## Shape

- **Main nouns:** list, manga, name, unit, last read, link, site, my status, manga status, Read on, latest release, favorite and visibility.
- **Rules that must always hold:**
  - The demo shows only made-up data, can never show the real list, and cannot be changed by anyone who uses it.
  - The whole list and each manga have their own public or private setting. Visitors can see a manga only when both are public.
  - The list starts private. New and imported manga are public unless the owner makes them private, but nobody else can see them while the list is private.
  - Publishing the list needs confirmation after the owner sees exactly what will be shared. While the list is public, adding one public manga, making one manga public, or using Undo to make a manga public again takes effect right away.
  - Restoring a backup always leaves the list private until the owner publishes it again. After the whole host is restored from a backup, it stays disconnected from the network until the app has made its list private.
  - Opening a link never changes progress. Read on updates automatically only when a higher last-read number is saved with the same unit and the owner has not changed the date, or when an edit is undone.
  - An import only runs while the list is private. It adds all new manga together or none, and never replaces an existing one. If any item is invalid, it adds nothing and says which items are wrong and why.
  - A change based on an old version never overwrites a newer one.
- **Expected size after one year:** up to about 500 manga and 100 visitors a week. These are test targets, not limits. One import of 1,000 items is also tested. New targets are set before phase 3.
- **Availability:** there is no downtime target, and phase 1 has no downtime alerts. The owner will follow written recovery steps, which are tested before real data is added. If a change cannot be saved, what they typed stays on the open page.

## Stack

React, TypeScript, Node.js and SQLite are already chosen. Versions and other tools are not. The decisions will be recorded in `docs/decisions/`.

## Open questions

| Question | Who decides | By when |
| --- | --- | --- |
| How familiar are visitors with this kind of tool? | Owner | When the screens are designed |
| Can the required AI review run at no extra cost? If not, which option does the owner approve? | Owner | When the automatic review is set up |
