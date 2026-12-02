# 0003. Keep the list and its manga in one aggregate

Date: 2026-12-01
Status: accepted

## Context

Phase 1 has one bounded context, `list`, so it does not need a context map. Several rules depend on the whole list, not on one manga:

- names are unique in the list;
- an import adds exactly what the owner confirmed in its preview, or nothing;
- before publishing the list, the owner must confirm exactly what will be shared;
- what visitors receive depends on the visibility of the list and of every manga.

`docs/standards/ddd.md` allows only one aggregate to change in each transaction. It also says that aggregates should be small. The expected size after one year is about 500 manga. Imports of up to 1,000 items are also tested.

## Decision

One aggregate, `MangaList`, owns the list's visibility and all its `Manga`. It is the only type of aggregate in phase 1. The owner's list and the read-only demo list are two separate `MangaList` aggregates, in separate databases.

- `Manga` is an entity inside `MangaList`. `LastRead`, `ReadingLink` and `SharedManga` are value objects. Code outside the aggregate makes changes only through `MangaList`.
- Changes are saved one at a time. Each one starts a write transaction before it loads the list. In that transaction, it checks any versions the rules require and compares any publish confirmation or import preview with the current list. Only then does it save.
- Each manga has its own version. Changes to different manga do not conflict, but a change based on an old version of the same manga is refused.
- The public page uses `MangaList` and `SharedManga` to choose what to share. It does not use a separate query, so the sharing rules exist in only one place. The owner's table may use a read model.

## Options considered

- **One aggregate for the whole list (chosen):** the rules above are checked in one place and saved in one transaction. The standard warns about one huge aggregate, but these rules must all be true at the same time. Changes wait for each other. Each change and each public request loads the whole list.
- **One aggregate for each manga, with a separate one for the list:** each part is smaller. A unique index could back up the name rule, and one transaction could cover an import. But an import would then change many aggregates in one transaction, which the standard does not allow. Publishing would also need to check many aggregates together.

## Consequences

- **Easier:** the rules for the whole list are in one place, and an import cannot be partly saved.
- **Harder:** each change takes more work as the list grows, and public requests load the whole list. The owner agrees on speed targets before the speed tests are written. Those tests use 500 manga, and an import of 1,000.
- **Tests:** two devices change different manga, two devices add the same name, and a manga changes while the list is being published.
- **Revisit:** if the list is too slow, or before phase 3, when there will be more than one real list and owner.
