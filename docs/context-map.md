# Context map

| Context | Holds | Code |
| --- | --- | --- |
| List | The owner's list, its manga and what visitors may see. | `src/list/` |
| Membership | Sign-up requests (`docs/decisions/0005-sign-up-requests.md`). Later, members and their approval. | `src/membership/` |

- The two contexts share no domain code and no tables. Membership never reads the list, and the list never reads membership.
- They share the SQLite database file, its database changes and backups, the web server and the pages bundle. The server registers each context's routes in its own route group.
