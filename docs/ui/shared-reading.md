# Sharing a reading

Part of the member's list page (`management.md`) and the forum (`forum.md`). Roadmap slices 15 and 19.

## Share button

Each row and each card in the member's own list gets a compact **Share** button after **Edit**. If the manga is already shared, the button says **Shared** and opens the same dialog in update mode.

## Share dialog

```text
+------------------------------------------------------------+
| Share Moon Garden on the forum                             |
|                                                            |
| Members will see exactly this card:                        |
| +--------------------------------------------------------+ |
| | Moon Garden                         Shared by Sam      | |
| | Manga status: Active  Sam's status: Reading            | |
| | Last read: 41                                          | |
| | "Slow start, but chapter 20 onward is great."          | |
| +--------------------------------------------------------+ |
| Your link, unit and dates are not shared.                  |
|                                                            |
| Comment (optional)                                         |
| [Slow start, but chapter 20 onward is great.__________]    |
| 44 of 500 characters                                       |
|                                                            |
|                                  [Cancel]  [Post to forum] |
+------------------------------------------------------------+
```

- The preview uses the same card component as the forum, built from the server's answer for this manga, not from the page's own copy. It updates as the comment is typed.
- **Cancel** is focused first. **Post to forum** is the filled button.
- The request sends what the member saw. If the manga changed in the meantime, for example on another device, the server refuses it (R-FORUM-002). The dialog then shows the new preview with `Warning: This manga changed. Check the card again before posting.`
- After posting, the dialog closes, the status message `Moon Garden was shared on the forum.` is announced, and the row's button becomes **Shared**.

## Update mode

Opening **Shared**, or **Update** on the forum, shows the same dialog with:

- the title `Update your shared reading of Moon Garden`;
- the current card and the new card side by side on desktop, and one above the other on a phone, each labeled `Now` and `After update`;
- the comment field with its current text;
- **Cancel**, **Delete from forum** and **Update** (filled).

**Delete from forum** opens a confirmation: `Delete your shared reading of Moon Garden? Its comments and thumbs up are deleted too. Your list does not change.` with **Keep it** (focused first) and **Delete**.

## Deleting the manga from the list

If a member deletes a manga that is shared, the delete dialog in `management.md` adds: `It stays on the forum until you delete it there.` The **Shared** button is gone, and the forum card shows **Delete** but no **Update**.

## Admin

The admin deletes another member's shared reading from the forum. The dialog says: `Delete Sam's shared reading of Moon Garden? Its comments and thumbs up are deleted too.` with **Keep it** (focused first) and **Delete**.
