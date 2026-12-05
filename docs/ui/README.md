# Screens

The text files in this folder are the source of truth for every screen. [DESIGN.md](DESIGN.md) describes the look, the images show the same screens, and `docs/decisions/0002-ui.md` explains the components and visual rules. The tokens are in [`src/list/interface/web/tokens.css`](../../src/list/interface/web/tokens.css), which the app and the mockups both load.

| Screen | File | Roadmap slices |
| --- | --- | --- |
| Management page (a member's list): table, cards, sorting, columns, switches, row buttons, Undo, updates from other devices, states, delete | [management.md](management.md) | 1, 4 to 14 |
| Adding and editing a manga | [manga-form.md](manga-form.md) | 5, 7, 8 |
| Importing a list | [import.md](import.md) | 23, 24, 26 |
| Login page | [login.md](login.md) | 1, 2, 25 |
| Read-only demo | [demo.md](demo.md) | 25 |
| Asking to join, typed email | [sign-up-typed-email.md](sign-up-typed-email.md) | 1 |
| Asking to join | [sign-up.md](sign-up.md) | 2 |
| After asking: sent, refused, approved | [sign-up-confirmation.md](sign-up-confirmation.md) | 2 |
| Admin: requests and members | [admin-requests.md](admin-requests.md) | 3, 20 |
| Forum, shared reading page, comments, copy to my list | [forum.md](forum.md) | 15 to 19 |
| Sharing a reading from the list | [shared-reading.md](shared-reading.md) | 15, 19 |
| Account and deleting it | [account.md](account.md) | 20 |
| Public page (retired) | [public.md](public.md) | Removed in 4 |
| Sharing the list (retired) | [sharing.md](sharing.md) | Removed in 4 |

Slice 21 (daily backups) and slice 22 (restore) have no screen. Backups are the maintainer's job and are never shown in the app.

There is no Alert column. Alerts are planned for a later phase.

## Members-only direction

`docs/decisions/0005-members-and-approval.md` removes the public page, visitors and visibility. Until slice 4 is built:

- `management.md`, `manga-form.md`, `import.md` and `demo.md` still mention visibility, **Preview public page** and making the list public or private. Slice 4 removes these from the screens and the files, and adds the member top bar (My list, Forum, Account, and Admin for the admin).
- `public.md` and `sharing.md` describe screens that will not be built. Slice 4 deletes the public page and these files.
- The images in `images/` and the views in `mockups.html` still show the single-owner screens. New views for the screens above are added before the slice that builds each one.

## Images

[`mockups.html`](mockups.html) draws every view from made-up data. It needs no network access, and loads no file except the app's `tokens.css`. Open it with `?view=` and an image name without `.png`. The images in `images/` were saved from it with a headless browser, at 1440 by 900 CSS pixels for desktop and 375 by 812 for phone. Views ending in `-dark` use the dark colors.

| View | Shows |
| --- | --- |
| `management-desktop-light`, `management-desktop-dark` | The management table, the sharing summary and Undo |
| `management-phone-light` | Cards with every row button, and the Sort and Columns menus |
| `edit-desktop-light`, `edit-phone-light`, `add-phone-light` | Editing a row, and the phone form for editing and adding, with the public-list warning |
| `conflict-desktop-light` | A version conflict that keeps what the owner typed |
| `delete-desktop-light` | The delete confirmation, with **Keep it** focused |
| `changed-desktop-dark` | The notice when another device changed the list while a row is being edited |
| `preview-desktop-light`, `publish-phone-light` | The public page preview, and confirming that the list becomes public |
| `import-preview-desktop-light`, `import-error-phone-light` | An import preview, and an import blocked by errors |
| `login-desktop-light`, `login-phone-light` | The login page with **Sign in** and **Try the demo** |
| `demo-desktop-light` | The read-only demo |
| `public-desktop-light`, `public-desktop-dark`, `public-phone-light`, `public-empty-phone-light` | The public page, and the page when there is no public list |

## Checks

Run on 2026-12-02 in a browser, on every view of `mockups.html`:

- **Contrast:** a script read the computed colors of every text, control boundary, switch track and thumb, icon and focus outline, and the background each one is on. It checked 1,476 pairs in light mode and 1,476 in dark mode. None failed. The lowest values were:
  - text: 4.7:1 in both modes, for white text on the main action color (limit 4.5:1);
  - control boundaries, switches, icons and focus outlines, against every surface they appear on: 3.72:1 in light mode and 3.53:1 in dark mode (limit 3:1). Row lines and panel borders are decorative and not checked.
- **The check works:** making secondary text `#9a9ea6` made it report 109 failures. With the real color, it reported none.
- **Width:** at 1440 by 900 and at 375 by 812, no view scrolls sideways, no control is cut off, and Save and Cancel are visible. The management table scrolls inside its own area when it does not fit.
- **Images:** every image was opened and compared with its text file.
- **Targets:** buttons are at least 40 CSS pixels high, and 44 on touch screens. Compact buttons and switches in table cells are at least 32. No target is smaller than 24 by 24.

Not yet checked: screen readers, Windows high contrast mode and real touch devices. They are checked when the screens are built.

## Browser guidance used

These patterns were checked with [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) on 2026-12-02. Where a guide and `docs/decisions/0002-ui.md` differ, the decision wins.

| Guide | Used for |
| --- | --- |
| `sortable-table` | A button in each sortable header, `aria-sort` on the sorted column only, keeping focus on the button, and one status message per sort |
| `responsive-table` | Labeled cards on narrow screens, and a table that scrolls inside its own named area |
| `dialog` | Naming dialogs, focusing the safe button first in delete and publish, and returning focus when they close |
| `color`, `dark-mode` | Light and dark values with `light-dark()`, `color-scheme`, a fallback for older browsers, and forced colors mode |

The guides `forms`, `accessible-error-announcement`, `accessibility`, `form-factor-adaptation`, `respect-os-text-scale` and `persistent-toast-notifications` matched these screens, but were not read in full yet. They are read before the screens that use them are built.
