# PMAFI message card

Renders a formal PMAFI statement as a Facebook-ready graphic — 1080×1350 (4:5),
captured at 2× so it survives Facebook's compression.

## Re-render after a change

```bash
npm run render
```

Output lands in `output/`.

## What to edit

Everything configurable is the `CONFIG` object at the top of `index.html`:

| Key | Notes |
|---|---|
| `CHAIRMAN_NAME` | Printed in the signature block |
| `CHAIRMAN_CLASS` | e.g. `PMA Class '77`. **Leave blank to hide the line** |
| `DATE_LINE` | Small gold line under the title |
| `LOGO` | Defaults to `assets/logo.png`. A missing file renders a grey circle and logs a warning rather than failing |
| `ORGANISATION` / `TITLE` / `SUBTITLE` / `ROLE` | Heading text |
| `BODY` | The message, one array entry per paragraph |

## How it decides the size

The body starts at 24px and steps down by 0.5px until the sheet fits 1350px,
never below 21px. Below that the type stops reading as a formal statement.

If the message will not fit one sheet even at 21px, it is split across two:
`christmas-message-1.png` and `-2.png`. The split picks the **largest body
size** first, then puts as much as will fit on page one, leaving the tail and
the signature for page two — which is how a real two-page letter sits. The
closing sheet anchors its signature to the foot so the leftover space reads as
margin rather than as a render that ran out.

The script prints the body size it chose and how full each sheet is.

## Fonts

EB Garamond (body) and Libre Franklin (headings), copied out of the
`@fontsource` packages into `assets/fonts/`. Nothing is fetched at render time,
so this works offline and cannot silently fall back to a system face.
