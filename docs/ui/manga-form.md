# Adding and editing a manga

Part of the management page. Slices 2, 4 and 5.

## Editing a row (desktop)

```text
| Name          | Last read            | Site         | My status   | Manga status | Read on | Latest release | Favorite     | Visibility | Actions         |
| [One Title  ] | [69.1 ] [Chapter v]  | site.example | [Paused  v] | [Hiatus   v] | Below   | Below          | (=o) No      | Public     | [Save] [Cancel] |
| Link [https://site.example/one-title/chapter-XXX              ]   Read on [2026-11-28] [Clear]   Latest release [          ] [Clear]   |
```

The edit row has a second line for Link, Read on and Latest release, so every field has room on a computer.

- **Edit** opens the row. The Last read field has focus, with its text selected.
- Enter in a field saves. Esc cancels after asking if anything changed.
- Only one row can be edited at a time. Hidden columns are shown until it is saved or canceled.
- Visibility is not in the edit form. It has its own switch in the table. While a row is being edited, that row shows Visibility as a word only.

## Adding (phone)

```text
+-----------------------------------+
| Add a manga                       |
| Name                              |
| [                               ] |
| Last read            Unit         |
| [        ]           [Chapter v]  |
| Link                              |
| [https://                       ] |
| My status        Manga status     |
| [Not set v]      [Not set v]      |
| Read on                           |
| [Unknown            ] [Clear]     |
| Latest release                    |
| [Unknown            ] [Clear]     |
| Favorite              (=o) No     |
| Visibility        (o=) Public     |
|                                   |
| [Save]  [Cancel]                  |
+-----------------------------------+
```

- On a computer, **Add** opens the same fields as a new row at the top of the table. On a phone, **Add** and **Edit** open the fields as a full-screen form. **Save** or **Cancel** returns to the list, with focus on that manga's card.
- The Name field has focus.
- Starting values: Unit `Chapter`, both statuses `Not set`, both dates unknown, Favorite off (`No`), Visibility on (`Public`).
- If the list is public, this text is under Visibility: `Your list is public. A Public manga is visible to visitors as soon as you save it.` There is no confirmation.

## Fields

| Field | Control | Notes |
| --- | --- | --- |
| Name | Text field, required | Spaces at the start and end are removed. |
| Last read | Text field, required | For example `69.1` or `005`. Kept exactly as entered. |
| Unit | Select: Chapter, Volume | |
| Link | Text field, required | `http` or `https`. `XXX` in capitals is replaced by the last-read number when the link is opened. |
| My status | Select: Reading, Paused, Dropped, Not set | |
| Manga status | Select: Active, Hiatus, Finished, Not set | |
| Read on | Date field with **Clear** | Empty means unknown. |
| Latest release | Date field with **Clear** | Empty means unknown. |
| Favorite | Switch, with `Yes` or `No` next to it | |
| Visibility | Switch, with `Public` or `Private` next to it | Only when adding. |

The form records whether the owner changed Read on, even if they chose the same date. When a higher last-read number is saved with the same unit and Read on was not changed, Read on becomes today's date on the owner's device.

## Field errors

Shown under the field after the owner leaves it or tries to save. The field is marked invalid, and the first invalid field gets focus when saving.

| Field | Message |
| --- | --- |
| Name, empty | `Enter a name.` |
| Name, already used | `Another manga is already called One Title.` |
| Last read | `Enter 1 to 6 digits, optionally followed by a point and 1 to 3 digits, such as 69.1.` |
| Link | `Enter a web address that starts with http:// or https://.` |
| Read on, Latest release | `Enter a date, or select Clear for unknown.` |

## Link warning

If the last-read number changes, the link has no `XXX`, and the link was not changed:

```text
+--------------------------------------------------+
| The link will still open the old page            |
| This link has no XXX, so it does not change when |
| the last-read number changes.                    |
|                 [Edit the link]  [Save anyway]   |
+--------------------------------------------------+
```

**Edit the link** has focus. It closes the dialog and moves focus to the Link field.

## Version conflict

If the manga changed on another device:

```text
| ! This manga changed on another device. Your changes were not saved.                 |
|   Saved now:   Last read 70, My status Reading                                       |
|   You typed:   Last read 71, My status Paused                                        |
|   [Keep editing with my changes]   [Use the saved version]                           |
```

- Nothing is overwritten. The fields still show what the owner typed.
- **Keep editing with my changes** loads the newer version underneath, so the next save is based on it.
- If the manga was deleted: `This manga was deleted on another device.` with **Add it again with my changes** and **Discard my changes**.

## Save failed or sign-in expired

What the owner typed stays in the fields. The messages are the ones in `management.md`, shown above the row.

## Keyboard

- Tab moves through the fields, then **Save** and **Cancel**.
- Enter in a text field saves. Esc asks `Discard your changes to One Title?` with **Keep editing** (focused) and **Discard**, if anything changed. Otherwise it closes the row.
- After saving or canceling, focus returns to the row's **Edit** button.
