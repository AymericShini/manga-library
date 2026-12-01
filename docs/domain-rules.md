# Domain rules

One sentence each, testable. The id appears in the test name. See `docs/standards/ddd.md`.

All of these rules belong to the `list` context. `docs/decisions/0003-one-list-aggregate.md` explains `MangaList`, and `docs/glossary.md` defines the terms.

| Id | Rule | Owner (aggregate, entity or value object) |
| --- | --- | --- |
| R-LIST-001 | A name is not empty after outer spaces are removed, and is unique in the list after Unicode NFC normalization, ignoring letter case in the same way in every language setting. | MangaList |
| R-LIST-002 | A last-read number is 1 to 6 digits, optionally followed by a point and 1 to 3 digits, after outer spaces are removed. | LastRead |
| R-LIST-003 | Last-read numbers are compared by their exact decimal value, and each keeps the text that was entered. | LastRead |
| R-LIST-004 | A link uses `http` or `https`, and its host name does not contain a number marker in any letter case. | ReadingLink |
| R-LIST-005 | Opening a link replaces every number marker with the last-read text, and leaves a link with no number marker unchanged. | ReadingLink |
| R-LIST-006 | Opening a link does not change the list. | MangaList |
| R-LIST-007 | When a higher last-read number is saved with the same unit and the owner has not changed the date, Read on becomes today in the owner's time zone. | Manga |
| R-LIST-008 | Read on changes automatically only as described in R-LIST-007. | Manga |
| R-LIST-009 | A Read on date changed by the owner is kept, even if it is the same as the old date. | Manga |
| R-LIST-010 | Visitors can see a manga only when both the list and that manga are public. | MangaList |
| R-LIST-011 | A shared manga contains only its name, unit, last read, my status, manga status and favorite. | SharedManga |
| R-LIST-012 | Publishing the list, or making every manga public while the list is public, is refused unless the owner confirmed exactly what would be shared now. | MangaList |
| R-LIST-013 | Making the list private takes effect without confirmation. | MangaList |
| R-LIST-014 | A new list is private, and a new manga is public unless the owner chooses Private before it is first saved. | MangaList |
| R-LIST-015 | An import is refused while the list is public. | MangaList |
| R-LIST-016 | An import adds every new manga or none, and never changes a manga already in the list. | MangaList |
| R-LIST-017 | A change based on an old version of a manga is refused. | Manga |
| R-LIST-018 | Undoing an edit restores only the fields in the edit form, never visibility. | Manga |
| R-LIST-019 | Undoing a change to every manga changes all of them or none. | MangaList |
| R-LIST-020 | A list restored from a backup is private until the owner publishes it again. | MangaList |
| R-LIST-021 | An import needs text values for name, link and last read and a true or false value for favorite, reports each invalid item by number, and sets both statuses to Not set, both dates to unknown and visibility to Public. | MangaList |

## Examples

- **R-LIST-001:** `É` stored as one character and as `E` plus an accent match. So do `One Title` and `one title`. `Hero's` and `Hero’s` do not match.
- **R-LIST-003:** `005` equals `5`, and `69` equals `69.0`. Each keeps its own text.
- **R-LIST-004:** `https://XXX.example/read` is refused. `https://site.example/read/XXX` is accepted.
- **R-LIST-016:** an item whose name is already in the list is skipped. Two items with the same name in the file are an error, and nothing is added.
- **R-LIST-021:** a missing `favorite`, the text `"true"` for `favorite`, or a JSON number for `chapitre` is an error. Extra fields, including `notifications`, are ignored. The preview suggests `Volume` when the path in the link contains `volume`, and `Chapter` otherwise. The owner can change it.

In the import file, the fields `manga`, `url`, `chapitre` and `favorite` become name, link, last read and favorite.
