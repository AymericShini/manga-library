# Context map

Three bounded contexts in one app and one SQLite database, from `docs/decisions/0005-members-and-approval.md`. Each context has its own folder under `src/`, its own tables and its own glossary entries. No context reads another's tables or imports another's domain.

| Context | Owns | Folder |
| --- | --- | --- |
| Membership | Requests to join, members, display names, roles, the deletion log | `src/membership` |
| List | Each member's `MangaList` and its manga | `src/list` |
| Forum | Shared readings, comments, thumbs up | `src/forum` |

## Who depends on whom

```text
            Membership
           /          \
   member id,       member id, display name,
   member removed   member removed
         /              \
      List  <---------  Forum
            a member's own manga (to share),
            add a copied manga
```

| Upstream | Downstream | Contract |
| --- | --- | --- |
| Membership | List, Forum | The request's **member id**, found from the checked email by the member route group. List and Forum never see an email. |
| Membership | List, Forum | The **member removed** event, with the member id. Each deletes that member's data, and the deletion is retried at start-up until it succeeds. |
| Membership | Forum | **Display names** for a set of member ids, read through a published interface. |
| List | Forum | **Shared fields of one manga in the requesting member's own list**: name, manga status, my status and last read. Nothing else is published. |
| List | Forum | **Add a copied manga** to the requesting member's list: name, manga status and link, with unit Chapter and last read 1. List applies its own rules, including R-LIST-001. |

## Notes

- Forum stores its own copy of the shared fields when a member shares or updates a reading, so it never reads a list to show a card.
- The demo uses only List, with its own read-only database. It has no Membership or Forum.
- Membership is supporting work, kept as plain code where `docs/standards/ddd.md` allows. Its rules still have tests.
- Until roadmap slice 2, Membership holds only sign-up requests with a typed email (`docs/decisions/0006-sign-up-before-sign-in.md`), and the sign-up route registers its group with the shared server wiring in `src/list/interface/http/route-groups.ts`.
