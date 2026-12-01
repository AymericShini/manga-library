# Glossary

The only vocabulary used in code, tests, issues and UI. No synonyms.

| Term | Context | Meaning |
| --- | --- | --- |
| Owner | List | The one person who manages the list. |
| Visitor | List | Anyone looking at the public page. They can only read it. |
| List | List | The owner's collection of manga. It has its own visibility. |
| Manga | List | One title the owner follows in the list. |
| Name | List | What the owner calls a manga. It is unique in the list. |
| Unit | List | What last read counts, in this order: `Chapter`, `Volume`. |
| Last read | List | The number of the last chapter or volume the owner finished, exactly as entered. It is not the next one to read. |
| Link | List | The web address used to open the last-read page. |
| Number marker | List | `XXX` in a link, replaced by the last-read number when the link is opened. |
| Site | List | The host name in a manga's link. It is not stored separately. |
| My status | List | Where the owner is with a manga, in this order: `Reading`, `Paused`, `Dropped`, `Not set`. |
| Manga status | List | Whether new parts of a manga are being released, in this order: `Active`, `Hiatus`, `Finished`, `Not set`. |
| Not set | List | A status the owner has not chosen. It is always sorted last and cannot be chosen to come first. |
| Read on | List | The date recorded for the owner's last-read progress, or unknown. |
| Latest release | List | The date the owner enters for the newest release, or unknown. |
| Favorite | List | Whether the owner has marked a manga as a favorite: yes or no. |
| Visibility | List | Whether a list or manga can be shared, in this order: `Public`, `Private`. A manga is shared only when both it and the list are `Public`. |
| Shared manga | List | The parts of a public manga that visitors can see while the list is public: name, unit, last read, my status, manga status and favorite. |
| Publish | List | To change the list's visibility from `Private` to `Public`. |
| Import | List | To add manga from a file after the owner has checked a preview. It never replaces manga already in the list. |
| Version | List | A hidden value that goes up each time a manga changes, used to refuse changes based on old data. |
