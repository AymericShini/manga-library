# Sharing the list

> **Retired** by `docs/decisions/0005-members-and-approval.md`: there is no public page in the members-only app. This screen is not built, and roadmap slice 4 removes sharing the list and this file.

Part of the management page. Slices 12, 13, 15 and 22.

## Summary line

Always above the table:

- `Your list is Private. Visitors can see 0 manga.` with **Make list public**.
- `Your list is Public. Visitors can see 12 manga.` with **Make list private**.

The number counts manga visitors can see now. While the list is private, it is always 0.

## Preview public page

**Preview public page** opens a panel that uses the same code that chooses what to send to visitors:

```text
+-----------------------------------------------------------------+
| Public page preview                                             |
| Your list is Private, so visitors see:                          |
|   "There is no public list here."                               |
| If you make it public, visitors will see these 12 manga:        |
| Name        | Last read  | My status | Manga status | Favorite  |
| Moon Garden | 41         | Reading   | Active       | Yes       |
| ...                                                             |
|                                                       [Close]   |
+-----------------------------------------------------------------+
```

- When the list is public, the first line says `Your list is Public, so visitors see these 12 manga:` and the second part is not shown.
- When the list is public but no manga is public, the preview says `Your list is Public, but no manga is public, so visitors see: "There is no public list here."`
- Units, links, sites, dates and private manga are never in the preview, because visitors never receive them.

## Publishing the list (phone)

```text
+-----------------------------------+
| Make your list public?            |
| Visitors will see these 12 manga, |
| with only: name, last read, my    |
| status, manga status and          |
| favorite.                         |
|  Moon Garden  41                  |
|  One Title    69.1                |
|  ...                              |
| Units, links, sites, dates and    |
| private manga stay hidden.        |
|                                   |
| [Keep it private]  [Make public]  |
+-----------------------------------+
```

- **Keep it private** has focus when the dialog opens. Esc keeps the list private.
- **Make public** sends what was shown. If the shared information changed since the dialog opened, nothing is published and the dialog shows the new information with: `What visitors would see has changed. Check it again before publishing.`
- After publishing, the status area says `Your list is public. Visitors can see 12 manga.`

## Making the list private

**Make list private** takes effect right away, with no confirmation. The status area says `Your list is private. Visitors see no manga.`

## One manga

- The **Visibility** switch on a row changes that manga right away.
- While the list is public, making a manga public, adding a Public manga, or using Undo to make a manga public again takes effect right away.
- **Undo visibility of One Title** restores only that manga's visibility.

## Keyboard

- Every button above is reachable with Tab. Esc closes the preview and the dialog, and returns focus to the button that opened them.
