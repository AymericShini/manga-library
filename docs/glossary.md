# Glossary

The only vocabulary used in code, tests, issues and UI. No synonyms.

| Term | Context | Meaning |
| --- | --- | --- |
| Owner | List | The member a list belongs to. Only they see and change it. Retired as a role by ADR 0005: the person who runs the app is the admin. |
| Visitor | List | Retired by ADR 0005, with the public page. Removed from code in the slice that removes the public page. |
| Demo user | List | Anyone using the demo. They can look at the demo list but not change it, and they do not have an account. |
| Demo list | List | A private list of made-up manga that demo users can see. It is kept apart from the owner's list and is never copied from it. |
| List | List | A member's collection of manga. `MangaList` in code. Each member has one real list, and the demo has one made-up list. |
| Manga | List | One title a member follows in their list. |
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
| Visibility | List | Retired by ADR 0005: nothing in a list is public. Removed from code with the public page. |
| Shared manga | List | Retired by ADR 0005. A manga shown to other members is a shared reading (Forum). |
| Publish | List | Retired by ADR 0005, with the public page. |
| Import | List | To add manga from a file after the owner has checked a preview. It never replaces manga already in the list. |
| Import preview | List | What an import would add or skip, and any errors, shown before the owner confirms it. |
| Undo | List | To reverse the owner's latest edit or visibility change to one manga. |
| Backup | List | A checked copy of the saved data, made every day while the app is running. |
| Restore | List | To replace the saved data with a backup. Every member in the deletion log is deleted again afterward. |
| Version | List | A hidden value that goes up each time a manga changes, used to refuse changes based on old data. |
| Admin | Membership | The one member who approves or refuses requests, removes members and deletes forum content. Set by the `ADMIN_EMAIL` setting. |
| Member | Membership | A person the admin approved. Each member has their own list. Known to List and Forum only by their member id. |
| Member id | Membership | A random id that names a member in every context. It is never reused. |
| Display name | Membership | The name other members see. 1 to 40 characters, unique among members and pending requests, ignoring letter case. Never an email. |
| Request to join | Membership | What a person sends from `/sign-up`: their checked email, display name and an optional note. `MembershipRequest` in code. |
| Sign-up request | Membership | The first form of a request to join (ADR 0006): the email is typed by the person and not checked. `SignUpRequest` in code. Replaced by the request to join in roadmap slice 2. |
| Note for the admin | Membership | The optional text a person adds to a request to join. `RequestNote` in code. |
| Pending | Membership | A request to join that the admin has not decided yet. |
| Refused | Membership | A request to join that the admin did not approve. Only its email is kept, until the admin forgets it. |
| Approve | Membership | To make a pending request's person a member. |
| Refuse | Membership | To turn down a pending request. |
| Forget | Membership | To delete a refused email, so that person can ask to join again. |
| Remove | Membership | To delete a member and all their data, done by the admin. |
| Delete account | Membership | To delete your own membership and all your data. |
| Member removed | Membership | The event sent when a member is removed or deletes their account. List and Forum delete that member's data. |
| Deletion log | Membership | The ids of members removed in the last 30 days, used to delete them again after a backup is restored. |
| Forum | Forum | The members-only page of shared readings. |
| Shared reading | Forum | A card on the forum: a copy of one manga's name, manga status, my status and last read, and an optional comment from the member who shared it. `SharedReading` in code. |
| Share | Forum | To post a shared reading after confirming its preview. |
| Update | Forum | To refresh a shared reading's copy from the member's list. |
| Comment | Forum | Plain text a member writes under a shared reading. |
| Thumbs up | Forum | One member's approval of another member's shared reading. One per member, and it can be taken back. |
| Copy to my list | Forum | To add a shared reading's manga to your own list, starting at last read 1, after confirming and giving a link. |
