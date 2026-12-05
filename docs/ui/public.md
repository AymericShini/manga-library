# Public page

> **Retired** by `docs/decisions/0005-members-and-approval.md`: there is no public page in the members-only app. This screen is not built, and roadmap slice 4 removes the public page and this file.

Address: `/`. Anyone, read-only. Slices 14 and 16.

## Desktop (1440 by 900)

```text
+---------------------------------------------------------------------------+
| Manga Library                                                    [Log in] |
|                                                                           |
| Shared manga                                                              |
| Name ^        | Last read    | My status | Manga status | Favorite        |
| Iron Orchard  | 3            | Reading   | Active       | Yes             |
| Moon Garden   | 41           | Reading   | Active       | Yes             |
| One Title     | 69.1         | Paused    | Hiatus       | No              |
| Quiet Harbor  | 205          | Not set   | Not set      | No              |
+---------------------------------------------------------------------------+
```

## Phone (375 by 812)

```text
+-----------------------------------+
| Manga Library            [Log in] |
| Shared manga          [Sort v]    |
| +-------------------------------+ |
| | Iron Orchard                  | |
| | Last read: 3                  | |
| | My status: Reading            | |
| | Manga status: Active          | |
| | Favorite: Yes                 | |
| +-------------------------------+ |
+-----------------------------------+
```

## Content

- Columns: Name, Last read (the number only), My status, Manga status and Favorite. Nothing else is ever shown.
- **Log in** links to `/login`.
- Sorting works as on the management page, with a sort button in each header. On a phone, **Sort** opens a menu.
- The page asks search engines not to index it.

## States

| State | What visitors see |
| --- | --- |
| Loading | `Loading…` |
| The list changed | The page checks every 30 seconds, and when its tab becomes active again, and updates by itself. The status area says `The list was updated.` If the list became private, the page says `There is no public list here.` |
| Private list, or no public manga | `There is no public list here.` The two cases look and respond exactly the same. |
| Error | `Error: This page could not be loaded. Try again later.` with **Retry**. No internal details. |

## Keyboard

- Tab reaches **Log in**, each sort button, and **Retry** when shown. After a sort, the status area says, for example, `Sorted by Name, Z to A.`
