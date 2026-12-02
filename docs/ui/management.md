# Management page

Address: `/manage`. Owner only (see `docs/decisions/0004-owner-access.md`). Slices 1 to 13 and 15.

## Desktop (1440 by 900)

```text
+--------------------------------------------------------------------------------------------------+
| Manga Library                                                             [Preview public page]  |
|                                                                                                  |
| Your list is Private. Visitors can see 0 manga.        [Make list public]   [Import]   [Add]     |
|                                                                                       [Columns v]|
| Manga list                                                                                       |
| Name ^      | Last read | Site         | My status | Manga status | Read on    | Latest release |  |
| Moon Garden | 41        | site.example | Reading   | Active       | 2026-11-28 | 2026-11-27     |  |
| One Title   | 69.1      | site.example | Paused    | Hiatus       | Unknown    | Unknown        |  |
|                                                                                                  |
|   ... Favorite  | Visibility   | Actions                                                         |
|       (o=) Yes  | (o=) Public  | [Open] [Edit] [Delete]                                          |
|       (=o) No   | (=o) Private |                                                                 |
|                                                                                                  |
| [Undo edit of One Title]                                                                         |
+--------------------------------------------------------------------------------------------------+
```

`(o=)` is a switch that is on, and `(=o)` is a switch that is off. The table scrolls sideways inside its own area if it does not fit. The page itself never scrolls sideways.

## Phone (375 by 812)

```text
+-----------------------------------+
| Manga Library        [Preview]    |
| Your list is Private.             |
| Visitors can see 0 manga.         |
| [Make list public]                |
| [Add] [Import] [Sort v] [Columns v]|
|                                   |
| +-------------------------------+ |
| | Moon Garden                   | |
| | Last read: 41                 | |
| | Site: site.example            | |
| | My status: Reading            | |
| | Manga status: Active          | |
| | Read on: 2026-11-28           | |
| | Latest release: 2026-11-27    | |
| | Favorite        (o=) Yes      | |
| | Visibility      (o=) Public   | |
| | [Open] [Edit] [Delete]        | |
| +-------------------------------+ |
+-----------------------------------+
```

## Columns

Name, Last read, Site, My status, Manga status, Read on, Latest release, Favorite, Visibility and Actions. There is no Alert column in phase 1.

- Last read shows only the number, exactly as entered, such as `41` or `69.1`. The unit is not shown in the table or cards. It is still in the edit form.
- Site is the link's host name. Selecting it opens the last-read page, like **Open**.
- Unknown dates show `Unknown`.
- **Favorite** and **Visibility** are switches. Next to each switch, a word says its value: `Yes` or `No`, and `Public` or `Private`. The value is never shown only by the switch position or a color.

## Sorting

- Every column except Actions has a sort button in its header. The first sort is Name, A to Z.
- Selecting a header again moves to the next order:
  - text: A to Z, then Z to A;
  - Last read: low to high, then high to low;
  - dates: newest first, then oldest first;
  - Favorite: favorites first, then favorites last;
  - My status, Manga status and Visibility: each value takes a turn at being first, and the other values keep their glossary order.
- Unknown dates and `Not set` are always last. `Not set` is never first. Ties are sorted by Name, A to Z.
- The header shows the order in words for statuses, for example `My status: Paused first`.
- After a sort, the status area says, for example, `Sorted by My status, Paused first.` Focus stays on the header button.
- On a phone, **Sort** opens a menu with every sortable column and order, and the current one checked.
- The sort is remembered in this browser. If the saved setting cannot be read, Name, A to Z is used.

## Columns menu

- **Columns** opens a menu of checkboxes for every column except Name and Actions, which cannot be hidden.
- Hidden columns are remembered in this browser. While a row is being edited, hidden columns are shown until it is saved or canceled.

## Switches and row buttons

| Control | What it does |
| --- | --- |
| **Favorite** switch | Marks or unmarks the manga as a favorite right away. |
| **Visibility** switch | On means Public, off means Private. Changes that manga's visibility right away. |
| **Open** | Opens the last-read page in a new tab, with every `XXX` replaced. The new page gets no access to the app and no referrer. Nothing is saved. |
| **Edit** | Opens the row for editing (see `manga-form.md`). Not available while another row is being edited. |
| **Delete** | Opens the delete confirmation. |

- Every control names its manga for screen readers, for example `Favorite, One Title` or `Edit One Title`. A switch's name stays the same; screen readers announce whether it is on or off.
- While a switch change is being saved, the switch cannot be used and the word next to it says `Saving…`. The switch keeps showing the last saved value until the save succeeds. If the save fails, it stays at the saved value and the error from **States** is shown.
- While a row is being edited, the switches in the other rows cannot be used.

## Undo

- After an edit or a visibility change, **Undo edit of One Title** or **Undo visibility of One Title** appears below the table. It stays until the next change or until the page is closed.
- If Undo conflicts with a newer change, nothing changes and the message says: `This manga changed on another device, so Undo did nothing.`

## Changes from another device

- The page checks every 30 seconds, and when its tab becomes active again, whether the list changed on another device.
- If nothing is being edited, the page updates by itself. It keeps the sort, hidden columns, scroll position and focus. The status area says `Updated with changes from another device.`
- If a row is being edited, nothing is replaced. A notice above the table says `This list changed on another device.` with **Refresh**. What the owner typed stays. **Refresh** updates the other rows and keeps the row being edited. Saving still follows the conflict rule in `manga-form.md`.

```text
| i This list changed on another device.                                   [Refresh] |
```

## Sharing summary

See `sharing.md`. The line above the table always says whether the list is public and how many manga visitors can see.

## States

| State | What the owner sees |
| --- | --- |
| Loading | `Loading your list…` in the table area. Controls that change data cannot be used yet. |
| Empty list | `Your list is empty.` with **Add** and **Import**. |
| The list does not load | `Your list could not be loaded.` with **Retry**. Never an empty list. |
| A save fails | `The change to One Title could not be confirmed. Nothing you typed was lost.` with **Try again**. The app checks the current version before trying again. |
| Sign-in expired | `Your sign-in has expired. Sign in again in a new tab, then come back and select Try again.` with **Sign in** (opens a new tab) and **Try again**. What the owner typed stays on the page. |

Errors start with the word `Error:` and an icon, never only a color. The status area announces them once. There is no backup warning: backups are checked by the maintainer outside the app.

## Delete confirmation

```text
+------------------------------------------+
| Delete One Title?                        |
| This cannot be undone. Only restoring a  |
| backup brings it back.                   |
|                    [Keep it]  [Delete]   |
+------------------------------------------+
```

- **Keep it** has focus when the dialog opens. Esc also keeps the manga.
- After deleting, the status area says `One Title was deleted.` and focus moves to the next row's Name, or to **Add** if the list is now empty.

## Keyboard

- Tab moves between the page buttons, the table and the Undo button. Inside the table, Tab moves through the switches, buttons and fields in each cell.
- Space turns a switch on or off. Enter or Space uses a button. Esc closes menus and dialogs, and returns focus to the button that opened them.
