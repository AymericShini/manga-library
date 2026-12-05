# Domain rules

One sentence each, testable. The id appears in the test name. See `docs/standards/ddd.md`.

All of these rules belong to the `list` context. `docs/decisions/0003-one-list-aggregate.md` explains `MangaList`, and `docs/glossary.md` defines the terms.

| Id | Rule | Owner (aggregate, entity or value object) |
| --- | --- | --- |
| R-LIST-001 | A name has outer whitespace (Unicode `White_Space`) removed before it is saved, is not empty, and differs from every other manga's name after Unicode NFC normalization, ignoring letter case in the same way in every language setting. | MangaList |
| R-LIST-002 | A last-read number is 1 to 6 ASCII digits (`0` to `9`), optionally followed by a point (`.`) and 1 to 3 ASCII digits, after outer whitespace (Unicode `White_Space`) is removed. | LastRead |
| R-LIST-003 | Last-read numbers are compared by their exact decimal value, and each keeps the text that was entered after outer whitespace (Unicode `White_Space`) is removed. | LastRead |
| R-LIST-004 | A link is a valid `http` or `https` web address, wherever its number markers are. | ReadingLink |
| R-LIST-005 | Opening a link replaces every number marker (`XXX` in capitals) in its original text with the last-read text, and changes nothing else in the link. | ReadingLink |
| R-LIST-006 | Opening a link does not change any saved data, including versions. | MangaList |
| R-LIST-007 | When a higher last-read number is saved with the same unit and the owner has not changed the date, Read on becomes today's date on the owner's device. | Manga |
| R-LIST-008 | Read on changes automatically only as described in R-LIST-007, or when an edit is undone (R-LIST-018). | Manga |
| R-LIST-009 | A Read on value changed by the owner, whether a date or unknown, is kept even if it is the same as the old value. | Manga |
| R-LIST-010 | Visitors can see a manga only when both the list and that manga are public. | MangaList |
| R-LIST-011 | A shared manga contains only its name, last read, my status, manga status and favorite. | SharedManga |
| R-LIST-012 | Publishing the list is refused unless the owner confirmed exactly what would be shared now. | MangaList |
| R-LIST-013 | Making the list private takes effect without confirmation. | MangaList |
| R-LIST-014 | A new list is private, and a new manga is public unless the owner chooses Private before it is first saved. | MangaList |
| R-LIST-015 | An import is refused while the list is public. | MangaList |
| R-LIST-016 | An import with an invalid item, or with two items that have the same name under R-LIST-001, adds nothing and reports every such item by its number, its name if it has one, and the reason. Otherwise it adds all new manga together, so a failure adds none, skips names already in the list, and never changes an existing manga. | MangaList |
| R-LIST-017 | An edit, deletion, favorite change, visibility change or Undo for one manga is refused if it is based on an old version of that manga. | Manga |
| R-LIST-018 | Undoing an edit restores only name, unit, last read, link, my status, manga status, Read on, latest release and favorite, and never visibility. | Manga |
| R-LIST-019 | Undoing a visibility change to one manga restores only its visibility. | Manga |
| R-LIST-020 | Restoring a backup makes the list private until the owner publishes it again. | MangaList (called by the restore use case) |
| R-LIST-021 | An import needs text values for name, link and last read. Favorite is true or false, and a missing or null favorite means No. The import reports each invalid item by its number, its name if it has one, and the reason, and sets both statuses to Not set, both dates to unknown and visibility to Public. | MangaList |
| R-LIST-022 | While the list is public, adding one public manga, making one manga public, or using Undo to make a manga public again takes effect without confirmation. | MangaList |
| R-LIST-023 | An import is refused unless it would add exactly what the owner confirmed in its preview. | MangaList |
| R-LIST-024 | What visitors receive reveals nothing about private manga, including how many there are, and is the same for a private list and a public list with no public manga. | MangaList |
| R-LIST-025 | Unless the owner chooses otherwise, a manga added by hand has unit Chapter, both statuses Not set, both dates unknown and favorite No. | Manga |
| R-LIST-026 | Unit, both statuses and visibility accept only the values in the glossary, and Read on and latest release accept only a date without a time, or unknown. | Manga for its values, MangaList for its own visibility |
| R-LIST-027 | The import preview suggests Volume if the path in the link contains `volume` in any letter case, and Chapter otherwise; the owner can change it. | MangaList |

## Membership rules

These rules belong to the `membership` context. R-MEM-002 and R-MEM-003 are built in their first form (`docs/decisions/0006-sign-up-before-sign-in.md`): display names are not unique yet, and only pending requests exist. The other ids proposed in `docs/decisions/0005-members-and-approval.md` are added by the slices that build them.

| Id | Rule | Owner (aggregate, entity or value object) |
| --- | --- | --- |
| R-MEM-002 | A display name has outer whitespace (Unicode `White_Space`) removed and is normalized to Unicode NFC, then has 1 to 40 characters and no control character. | DisplayName |
| R-MEM-003 | A new sign-up request is Pending. A request with the same email as an existing request is not saved again, and the person gets the same answer as for a new request. | SignUpRequest |
| R-MEM-008 | An email has outer whitespace (Unicode `White_Space`) removed, is at most 254 characters, contains no whitespace or control character, and has exactly one `@` with text before it and a domain after it that contains a dot not at either end. Two emails are the same when they match ignoring ASCII letter case. | Email |
| R-MEM-009 | A note for the admin is optional. It has outer whitespace removed, an empty note means no note, and it has at most 280 characters and no control character other than a line break. | RequestNote |

## Examples

- **R-LIST-001:** `É` stored as one character and as `E` plus an accent match. So do `One Title` and `one title`. `Hero's` and `Hero’s` do not match, and neither do `ß` and `SS`.
- **R-LIST-003:** `005` equals `5`, and `69` equals `69.0`. Each keeps its own text.
- **R-LIST-004:** `https://XXX.example/read` is accepted, even though the last-read number changes which site opens. The owner decides where the marker goes. `javascript:alert(1)` is refused.
- **R-LIST-005:** in `https://site.example/xxx/XXX`, only the capital `XXX` is replaced.
- **R-LIST-016:** an item whose name is already in the list is skipped. One invalid item, or two items with the same name in the file, means that nothing is added. If items 3 and 7 are both named `One Title`, the report names both items, `One Title` and the reason: the same name appears twice.
- **R-MEM-002:** `  Ana  ` becomes `Ana`. A name of 41 characters, or only spaces, is refused.
- **R-MEM-008:** ` Ana@Example.com ` is kept as `Ana@Example.com` and is the same email as `ana@example.com`. `ana@example`, `ana@@example.com`, `@example.com` and `ana @example.com` are refused.
- **R-LIST-021:** a missing `favorite` or `"favorite": null` becomes No. The text `"true"` for `favorite`, or a JSON number for `chapitre`, is an error. A missing or null `manga`, `url` or `chapitre` is an error. Extra fields, including `notifications`, are ignored.

In the import file, the fields `manga`, `url`, `chapitre` and `favorite` become name, link, last read and favorite.
