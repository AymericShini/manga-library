# Forum

Addresses: `/forum` and `/forum/<shared reading id>`. Approved members only (R-MEM-001). Roadmap slices 15 to 19.

The forum is where members see each other's shared readings. Sharing starts from a member's own list (`shared-reading.md`).

## Forum page, desktop (1440 by 900)

```text
+--------------------------------------------------------------------------------------------+
| [logo] Manga Library     My list   Forum                                        Account    |
|                                                                                            |
| Forum                                                                                      |
| Shared readings from members, newest first.                                                |
|                                                                                            |
| +----------------------------------------------------------------------------------------+ |
| | Moon Garden                                                    Shared by Sam, 2026-12-04| |
| | Manga status: Active    Sam's status: Reading    Last read: 41                         | |
| | "Slow start, but chapter 20 onward is great."                                          | |
| | 3 thumbs up  ·  2 comments                                                             | |
| | [Thumbs up: No]   [Comments]   [Copy to my list]                                       | |
| +----------------------------------------------------------------------------------------+ |
| +----------------------------------------------------------------------------------------+ |
| | Iron Orchard                                     Shared by you, 2026-12-03  Updated     | |
| | Manga status: Hiatus    Your status: Paused     Last read: 3                           | |
| | 0 thumbs up  ·  0 comments                                                             | |
| | [Comments]   [Update]   [Delete]                                                       | |
| +----------------------------------------------------------------------------------------+ |
|                                                                                            |
| [Show more]                                                                                |
+--------------------------------------------------------------------------------------------+
```

## Forum page, phone (375 by 812)

```text
+-----------------------------------+
| [logo] Manga Library      [Menu]  |
| Forum                             |
| +-------------------------------+ |
| | Moon Garden                   | |
| | Shared by Sam, 2026-12-04     | |
| | Manga status: Active          | |
| | Sam's status: Reading         | |
| | Last read: 41                 | |
| | "Slow start, but chapter 20   | |
| | onward is great."             | |
| | 3 thumbs up · 2 comments      | |
| | [Thumbs up: No]               | |
| | [Comments] [Copy to my list]  | |
| +-------------------------------+ |
+-----------------------------------+
```

## Card content

- Each card is a panel with the manga's name as a heading, then the sharer's display name and the date it was shared. `Updated` follows the date when the member updated it later.
- It shows exactly the shared fields (R-FORUM-001): manga status, the sharer's my status, last read (the number only) and the comment. No link, site, unit or date from the list.
- The comment is plain text in quotation marks, shown as written, with line breaks kept. Text that looks like a link is not a link.
- Counts are words: `1 thumb up`, `3 thumbs up`, `0 comments`.
- Buttons depend on who is looking:
  - On another member's card: **Thumbs up** as a toggle button with its state written on it (`Thumbs up: No` or `Thumbs up: Yes`, with `aria-pressed`), **Comments** and **Copy to my list**.
  - On your own card: **Comments**, **Update** and **Delete**. There is no thumbs up (R-FORUM-004).
  - The admin also sees **Delete** on every card.
- Cards are newest first, 20 at a time. **Show more** loads the next 20 and moves focus to the first new card.
- With no shared readings: `No one has shared a reading yet. Share one from your list.` with a link to `/list`.

## Shared reading page with comments

`/forum/<id>` and **Comments** open the same card on its own page, followed by its comments:

```text
| <- Back to the forum                                                         |
| [the card, as above]                                                         |
|                                                                              |
| Comments (2)                                                                 |
| Kenji, 2026-12-04                                                            |
| Agreed, the art gets better too.                                             |
|                                                                              |
| You, 2026-12-05, Edited                                     [Edit] [Delete]  |
| Adding it to my list.                                                        |
|                                                                              |
| Add a comment                                                                |
| [__________________________________________________________________]         |
| 0 of 1,000 characters                                     [Post comment]     |
```

- Comments are oldest first, each with display name and date. `You` replaces your own display name.
- **Edit** turns the comment into a field with **Save** and **Cancel**. Saving an edited comment adds `Edited`.
- **Delete** opens a dialog: `Delete your comment? This cannot be undone.` with **Keep it** (focused first) and **Delete**. The admin sees **Delete** on every comment, and its dialog names the author.
- Errors keep what was typed: `Error: Write a comment first.`, `Error: Use 1,000 characters or fewer.`, `Error: Your comment was not posted. Try again.`
- If the shared reading was deleted, the page says `This shared reading was deleted.` with a link back to the forum.

## Copy to my list

**Copy to my list** opens a dialog (R-FORUM-006):

```text
+--------------------------------------------------+
| Add Moon Garden to your list?                    |
|                                                  |
| It starts at chapter 1, with manga status Active.|
| Your status and dates start as Not set and       |
| unknown.                                         |
|                                                  |
| Link                                             |
| [https://_____________________________________]  |
| Where you will read it. Put XXX where the        |
| chapter number goes.                             |
|                                                  |
|                         [Cancel]  [Add to list]  |
+--------------------------------------------------+
```

- **Cancel** is focused first. **Add to list** is the filled button.
- The link follows the same rules and errors as the manga form (`manga-form.md`, R-LIST-004).
- If the name is already in the member's list, the dialog says instead: `Moon Garden is already in your list.` with **Close** and a link to it. Nothing is added.
- After adding, the dialog closes, the status message `Moon Garden was added to your list.` is announced, and the button on that card becomes the text `In your list`.

## Keyboard

- Each card is reached with Tab through its buttons, in the order shown. The card heading is a link to its own page.
- The Thumbs up button toggles with Space or Enter and keeps focus.
