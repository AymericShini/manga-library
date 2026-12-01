# Brief

Answers come from `docs/standards/brief-questions.md`.

## Purpose and users

Manga Library is a web app for keeping track of manga. It shows what its owner reads, where they stopped, and where to continue. It replaces a list kept by hand, where the owner opens each current favorite in turn to look for a new chapter. The owner can also choose which manga to share on a public page.

- **Owner:** one person, who manages the whole list. They decide whether the app is good enough. This is an app for real use, not a demonstration.
- **Visitors:** friends and occasional visitors, who can only read what the owner shares. They do not have accounts.

It is being built now because the weekly check is still done by hand, with the list kept in a separate file.

## The one thing it must get right

A private manga is never sent to a visitor.

Only the owner can change the list, and the list is not lost.

Problems should show up in the owner's preview of the public page, tests of the exact server responses, and checks of the live site while signed out. If private information might be visible, the app is taken offline right away and stays offline until it is fixed.

## Success

- **Smallest useful version:** the owner can do their weekly check from the table, from opening the last-read page to saving the new number.
- **Signal:** the owner completes four weekly checks without using the old list file. There is no target for how long a check takes.
- **Later check:** six months after the first release, make a small, real change and record how hard it was.

## Non-goals

Phase 1 does not include:

- Alerts, background checks or requests to manga sites. Alerts are planned for phase 2.
- Accounts, friends, comments, recommendations between users, or more than one list. Accounts and community features are planned for phase 3.
- Sorting by several columns.
- A "mark as read" button.
- Search, filters or cover images.

It will never host chapters, let people read them in the app, or copy content from manga sites. It links to pages the owner chose and does not replace those sites.

## Constraints

- **Deadline:** none. Reliability comes before speed.
- **Cost:** no extra cost. The owner must agree before anything that costs money is chosen. The limits on weekly hours and AI usage are open questions.
- **Maintenance:** the owner maintains the app with AI help, and reviews every change before it is merged.
- **Platform:** one web app, built with React, TypeScript, Node.js and SQLite. Both the owner and visitors can use it on a computer or phone. It runs on a self-hosted Linux host behind an outbound tunnel.
- **Owner access:** until accounts exist, Cloudflare Access protects the management pages, and the server checks access too.
- **Import:** the app must import the owner's existing list from a JSON file.
- **Language and accessibility:** the app is in English and meets WCAG 2.2 AA.
- **Legal:** no specific legal requirement has been identified. This has not had a legal review. Reading links are never public. The rules for other people's data and for discussions are reviewed before phase 3.

## Stakes tier

Tier 2, because the app is live and public, and a mistake could expose private information, let someone else change the list, or lose it. Tier 2 applies from phase 1.

If the app is wrong for a day, the owner could lose track of their reading, or private information could be exposed. Saved data can be restored from a backup, but changes made after that backup may be lost. Information that has been shared cannot be taken back. Downtime alone does little harm.

## Data and privacy

- **Data held:** the owner's reading activity, reading links, private manga and, in the app's settings, the owner's email. Phase 1 stores no visitor accounts.
- **Public data:** only a shared manga's name, unit, last read, both statuses and whether it is a favorite. Links, sites, dates, private manga and how many manga are private are never public.
- **Storage:** the list is in a SQLite database on the host. Verified daily backups are copied to another physical machine, and the latest 14 are kept. Backups are as private as the database. The owner's email is supplied as a setting when the app runs. It is never in the repository, Docker image or logs.
- **Deletion:** data is kept until the owner deletes it. A deleted manga can stay in older backups until they are replaced.
- **Development:** only made-up data is used. The real list is never committed, used in tests, put in logs, or sent to a model or other service.
- **Before real data is added:** the live checks for owner access, the exact public responses and caching must pass, and a backup must be restored successfully.

## Shape

- **Main nouns:** list, manga, name, unit, last read, link, site, my status, manga status, Read on, latest release, favorite and visibility.
- **Rules that must always hold:**
  - Visitors can see a manga only when both the list and that manga are public.
  - The list starts private. New and imported manga are public unless the owner makes them private, but nobody else can see them while the list is private.
  - Publishing the list needs confirmation after the owner sees exactly what will be shared.
  - Opening a link never changes progress. Read on updates automatically only when a higher last-read number is saved with the same unit and the owner has not changed the date.
  - An import only runs while the list is private. It adds every new manga or none, and never replaces an existing one.
  - A change based on an old version never overwrites a newer one.
- **Expected size after one year:** up to about 500 manga and 100 visitors a week. These are test targets, not limits. One import of 1,000 items is also tested. New targets are set before phase 3.
- **Availability:** there is no downtime target, and phase 1 has no downtime alerts. The owner follows written recovery steps. If a change cannot be saved, what they typed stays on the open page.

## Stack

Decided in `docs/decisions/`. React, TypeScript, Node.js and SQLite are already chosen. Versions and other tools are chosen next.

## Open questions

| Question | Who decides | By when |
| --- | --- | --- |
| How many hours a week can the owner spend on the project? | Owner | B4 |
| Is there a limit on AI usage? | Owner | B4 |
| Which other physical machine can store backups at no extra cost? | Owner | B4 |
| How familiar are visitors with this kind of tool? | Owner | B6 |
| Can the required AI review run at no extra cost? If not, which option does the owner approve? | Owner | D8 |
