# Manga Library design

How the app looks and feels. Agents read this before changing any screen. Values live in [`tokens.css`](../../src/list/interface/web/tokens.css), and the screens are in this folder.

This is Manga Library's own design. It takes its general direction from an MIT-licensed analysis of Linear's site in [VoltAgent/awesome-design-md](https://github.com/VoltAgent/awesome-design-md), read on 2026-12-02. It does not use Linear's name, logo, fonts or exact colors, and it is not meant to look like Linear's product.

## Character

A calm, dense tool for checking a list every week. The table is the main content, and the rest of the page stays quiet around it.

- **Surfaces carry the structure.** The page, panels and controls sit on a small ladder of surfaces, separated by thin lines. Cards that stand alone, such as the login card and state cards, also get a soft shadow.
- **One accent.** A lavender-blue accent marks the main action, links, focus and switches that are on. Nothing else is colored, except errors and warnings.
- **Words carry meaning.** Every status, value and visibility is written in words. Color and switch position only add to them.
- **Dense, but easy to tap.** Text in the table is slightly smaller than body text, rows are compact, and every control still has a large enough target.

## Colors

The app follows the system's light or dark setting. Dark is the reference: light uses the same roles with inverted surfaces.

| Role | Use |
| --- | --- |
| Background | The page |
| Panel | The table area, cards, dialogs and the login panel |
| Control | Fields, buttons other than the main action, and switch thumbs |
| Hairline | Lines between rows and around panels. Decorative only. |
| Control border | Borders that show where a field, button or switch is. At least 3:1 against what is behind it. |
| Text, secondary text | Content, and labels, column headers and hints |
| Action, action text | The main action button, such as **Add**, **Save** or **Make public** |
| Link | Links and the site name |
| Focus | The focus outline |
| Error, warning, and their surfaces | Error and warning notices only |

- Use the accent only for the main action in a view, links, focus and switches that are on.
- Never use the accent as a panel or section background.
- Do not add other colors. The only gradient is a faint accent glow behind the login card. Shadows are only the card shadow, the dialog shadow and a hairline shadow under the main action.

## Text

- System fonts. Sizes use `rem`.
- Page titles are semibold with slightly tightened letter spacing. Body text is regular.
- Table cells and secondary text use the small size. Buttons use the small size at medium weight.
- Numbers in Last read and dates use tabular figures, so columns line up.

## Shapes and spacing

- Spacing follows a 4-pixel step.
- Buttons, fields and switches have 8-pixel corners, or fully round for switches. Panels and cards have 12-pixel corners.
- Buttons have about 8 by 14 pixels of padding. Targets are at least 40 CSS pixels high, and 44 on touch screens. Inside table rows and headers, compact buttons, switches and sort buttons are smaller, but never less than 24 by 24.
- Panels have a hairline border. Standalone cards (login, state cards) have 16-pixel corners and the card shadow; dialogs have a soft shadow.

## Components

- **Table:** header text in the secondary color and small size, a hairline between rows, and a slightly lighter row background on hover. Names are medium weight.
- **Switch:** a rounded track with a round thumb. Off is the control border color, on is the accent. The value is written next to it: `Yes` or `No`, `Public` or `Private`.
- **Buttons:** the main action is filled with the accent. Other buttons use the control surface with a control border. In table rows, buttons are compact and text-only.
- **Notices:** a thin border and a tinted surface, an icon and a first word (`Error:`, `Warning:`). Information notices, such as an update from another device, use the panel surface.
- **Dialogs:** panel surface, 12-pixel corners and a dimmed page behind them.
- **Cards:** on narrow screens, each manga is a panel with its name as a heading, labeled values, the switches, and the row buttons.

- **Top bar:** on owner pages, a sticky bar with the logo mark and the site name, on a slightly see-through background with a hairline below.
- **Badge:** a small round label with an icon and a word, such as `Private`, next to a page title.
- **State cards:** loading problems and expired sign-ins show a centered card with an icon, the message, an optional hint, and its buttons.
- **Loading:** a pulsing placeholder bar next to the loading text. It does not pulse when the system asks for reduced motion.
- **Icons:** simple line icons drawn inline in `icons.tsx`, hidden from screen readers, always next to a word. No icon package.

## Do and don't

- **Do** keep each view to one filled accent button.
- **Do** show a value as a word next to its switch.
- **Don't** put a value and a separate button in the same table cell.
- **Don't** show Chapter or Volume next to Last read in the table or cards. Forms and the import preview show the unit in its own field.
- **Don't** use color as the only sign of anything.
