# Demo

Address: `/demo`. Anyone, read-only, with made-up data. Slice 21.

## Desktop (1440 by 900)

```text
+--------------------------------------------------------------------------------------------------+
| Manga Library   [Demo user: view only]                       [Preview public page] [Leave the demo]|
|                                                                                                  |
| This is a made-up list. You can sort, show or hide columns, open example links and preview the   |
| public page. You cannot change anything.                                                         |
|                                                                                       [Columns v]|
| Name ^      | Last read  | Site        | My status | Manga status | Read on    | Latest release | |
| Moon Garden | 41         | example.com | Reading   | Active       | 2026-11-28 | 2026-11-27     | |
|   ... Favorite | Visibility | Actions                                                            |
|       Yes      | Public     | [Open]                                                             |
+--------------------------------------------------------------------------------------------------+
```

## Content

- The label **Demo user: view only** is always visible, also on a phone.
- The table, cards, sorting, Sort menu and Columns menu work as in `management.md`.
- **Open** opens the example link, which goes to `https://example.com/`.
- **Preview public page** works as in `sharing.md`. The demo list is private, so the preview says what visitors would see if it were public.
- Favorite and Visibility are shown as words, with no switches. There is no Add, Edit, Delete, Make list public, Make list private, Import or Undo button.
- **Leave the demo** goes to `/login`.
- The made-up manga include every status, both units, both visibilities, favorites and non-favorites, and unknown dates.
- The page asks search engines not to index it.

## Phone

On a phone, the demo uses the cards from `management.md`, read-only: Favorite and Visibility are words, and each card has only **Open**. **Sort**, **Columns**, **Preview public page** and **Leave the demo** are above the cards, with the label **Demo user: view only**.

## States

| State | What demo users see |
| --- | --- |
| Loading | `Loading the demo…` |
| Error | `Error: The demo could not be loaded. Try again later.` with **Retry** and **Leave the demo**. |

## Keyboard

- As on the management page. **Leave the demo** is reachable with Tab from the top of the page.
