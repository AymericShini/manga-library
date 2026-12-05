# Glossary

The only vocabulary used in code, tests, issues and UI. No synonyms.

| Term | Context | Meaning |
| --- | --- | --- |
| Owner | List | The one person who manages the list. |
| Visitor | List | Anyone looking at the public page. They can only read it. |
| Demo user | List | Anyone using the demo. They can look at the demo list but not change it, and they do not have an account. |
| Demo list | List | A private list of made-up manga that demo users can see. It is kept apart from the owner's list and is never copied from it. |
| List | List | A collection of manga, with its own visibility. `MangaList` in code. The owner has one real list, and the demo has one made-up list. |
| Manga | List | One title the owner follows in the list. |
| Name | List | What the owner calls a manga. It is unique in the list. |
| Unit | List | What last read counts, in this order: `Chapter`, `Volume`. |
| Last read | List | The number of the last chapter or volume the owner finished, as entered after outer whitespace (Unicode `White_Space`) is removed. It is not the next one to read. |
| Link | List | The web address used to open the last-read page. `ReadingLink` in code. |
| Number marker | List | Exactly `XXX`, in capitals, anywhere in a link. It is replaced by the last-read number when the link is opened. |
| Site | List | The host name in a manga's link. It is not stored separately. |
| My status | List | Where the owner is with a manga, in this order: `Reading`, `Paused`, `Dropped`, `Not set`. |
| Manga status | List | Whether new parts of a manga are being released, in this order: `Active`, `Hiatus`, `Finished`, `Not set`. |
| Not set | List | A status the owner has not chosen. It is always sorted last and cannot be chosen to come first. |
| Read on | List | The date recorded for the owner's last-read progress, or unknown. |
| Latest release | List | The date the owner enters for the newest release, or unknown. |
| Favorite | List | Whether the owner has marked a manga as a favorite: yes or no. |
| Visibility | List | Whether a list or manga can be shared, in this order: `Public`, `Private`. A manga is shared only when both it and the list are `Public`. |
| Shared manga | List | The parts of a public manga that visitors can see while the list is public: name, last read, my status, manga status and favorite. |
| Publish | List | To change the list's visibility from `Private` to `Public`. |
| Import | List | To add manga from a file after the owner has checked a preview. It never replaces manga already in the list. |
| Import preview | List | What an import would add or skip, and any errors, shown before the owner confirms it. |
| Undo | List | To reverse the owner's latest edit or visibility change to one manga. |
| Backup | List | A checked copy of the saved data, made every day while the app is running. |
| Restore | List | To replace the saved data with a backup. The list is private afterward. |
| Sign-up request | Membership | A request to join the app, sent from `/sign-up` with an email, a display name and an optional note. `SignUpRequest` in code. |
| Display name | Membership | The name a person chooses for other members to see instead of their email. |
| Note for the admin | Membership | Optional text a person adds to their sign-up request. `RequestNote` in code. |
| Pending | Membership | A sign-up request that the admin has not reviewed yet. |
| Admin | Membership | The person who reviews sign-up requests. In phase 1, the owner. |
| Version | List | A hidden value that goes up each time a manga changes, used to refuse changes based on old data. |
