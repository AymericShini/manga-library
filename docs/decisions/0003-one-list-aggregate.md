# 0003. Keep the list and its manga in one aggregate

Date: 2026-12-01
Status: accepted

## Context

Phase 1 has one bounded context, `list`, so it does not need a context map. Several rules depend on the whole list, not on one manga:

- names are unique in the list;
- an import adds every new manga or none;
- changing the visibility of every manga, or undoing that change, affects all of them or none;
- the owner must confirm exactly what will be shared before publishing the list, or before making every manga public while the list is public.

`docs/standards/ddd.md` allows only one aggregate to change in each transaction. It also says that aggregates should be small. The expected size after one year is about 500 manga. Imports of up to 1,000 items are also tested.

## Decision

One aggregate, `MangaList`, owns the list's visibility and all its `Manga`. It is the only aggregate in phase 1.

- `Manga` is an entity inside `MangaList`. `LastRead`, `ReadingLink` and `SharedManga` are value objects. Code outside the aggregate only uses `MangaList`.
- Each change loads the current list and saves it in the same transaction, so it cannot overwrite another manga with old data.
- Each manga has its own version. Changes to different manga do not conflict, but a change based on an old version of the same manga is refused.

## Options considered

- **One aggregate for the whole list (chosen):** every rule above can be checked in one place and saved in one transaction. Every change loads the whole list, even when only one manga changes.
- **One aggregate for each manga, with a separate one for the list:** smaller, but imports, changes to every manga and publishing would need to change or check many aggregates together, which the standard does not allow.

## Consequences

- **Easier:** the rules for the whole list are in one place, and an import or change to every manga cannot be partly saved.
- **Harder:** each change takes more work as the list grows. Tests with 500 manga, and with an import of 1,000, must show that this is fast enough.
- **Revisit:** if those tests show that it is too slow, or before phase 3, when there will be more than one list and owner.
