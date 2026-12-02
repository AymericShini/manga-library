# Importing a list

Part of the management page. Slices 19, 20 and 22.

## Choosing a file

```text
+--------------------------------------------------+
| Import manga                                     |
| Choose a JSON file of up to 1 MB and 1,000 items.|
| Nothing is saved until you confirm.              |
| [Choose file]  No file chosen                    |
|                                     [Cancel]     |
+--------------------------------------------------+
```

- **Import** opens this dialog. **Choose file** has focus.
- A file that starts with a UTF-8 byte-order mark is read normally.
- If the list is public, the dialog says instead: `Make your list private before importing.` with **Make list private** and **Cancel**. No file can be chosen.

## Preview (desktop)

```text
+--------------------------------------------------------------------------+
| Import preview: list.json                                                |
| 3 manga will be added. 1 will be skipped. No errors.                     |
|                                                                          |
| Will be added                                                            |
| #  | Name          | Last read | Unit       | Favorite                   |
| 1  | Silver Tide   | 12        | [Chapter v]| No                         |
| 2  | Glass Meadow  | 3         | [Volume v] | Yes                        |
| 4  | North Lantern | 205       | [Chapter v]| No                         |
|                                                                          |
| Will be skipped, because the name is already in your list                |
| 3  | Moon Garden                                                         |
|                                                                          |
| New manga are Public, with both statuses Not set and both dates unknown. |
| A missing favorite means No.                                             |
|                                     [Cancel]  [Add 3 manga]              |
+--------------------------------------------------------------------------+
```

- Units start as suggested: Volume if the link's path contains `volume`, otherwise Chapter. The owner can change them.
- An item with no `favorite`, or with `"favorite": null`, is added with Favorite No. A missing or null name, link or last read is an error.
- Focus moves to the summary line when the preview appears.

## Errors (phone)

```text
+-----------------------------------+
| Import preview: list.json         |
| Error: nothing can be added.      |
| Fix these 2 items in the file,    |
| then choose it again.             |
|                                   |
| Item 5, Silver Tide:              |
|  favorite must be true, false or  |
|  left out.                        |
| Items 7 and 9, One Title:         |
|  the same name appears twice.     |
|                                   |
| [Choose another file]  [Cancel]   |
+-----------------------------------+
```

- Every error names the item number, the name if it has one, and the reason.
- File errors: `This file is larger than 1 MB.`, `This file has more than 1,000 items.`, `This file is not a list of manga in JSON.`

On a phone, the preview shows each item as a card with its number, name, last read, a Unit select and favorite, then the skipped items and the buttons.

## Confirming

- **Add 3 manga** adds them all together, or none.
- Success: `3 manga were added. 1 was skipped.` The dialog closes and focus moves to the table.
- If the list changed since the preview: `Your list changed since this preview. Nothing was added. Check the new preview.` A new preview is shown.
- If the import fails: `The import failed. Nothing was added.` with **Try again** and **Cancel**.

## Keyboard

- Tab moves through the file button, the unit selects and the dialog buttons. Esc cancels, and focus returns to **Import**.
