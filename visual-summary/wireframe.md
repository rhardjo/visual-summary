# HTML wireframe quality

Read this in full before authoring ANY wireframe; do not author from memory.
(Adapted from BuilderIO/agent-native, MIT, for visual-summary's standalone renderer.)

> Font note: the upstream sketch font is **Excalifont**, which isn't on a public CDN — this
> renderer uses **Kalam** as the stand-in. Self-host Excalifont in `template.html` for a pixel
> match. The `--wf-*` tokens and neutral slate accent already mirror the Plan default theme.

**A wireframe is an HTML mockup. The renderer owns the look; you write the content.**
Set each frame's `html` to a self-contained, semantic HTML fragment of the screen and set its
`surface`. The renderer owns the surface frame, the handwriting font, and the rough.js sketch
overlay — you never write `<html>/<body>/<script>/<style>` tags or any width/height/coordinates.
You write real HTML layout and real product content; the renderer styles and roughens it.

**Write PLAIN semantic HTML and let the renderer style it.** Bare elements
(`h1/h2/h3`, `p`, `button`, `input`, `<input type="checkbox">`, `a`, `hr`, `small`, `strong`)
are auto-themed — no classes needed. Helper classes carry the rest:

- `.wf-card` / `.wf-box` — a bordered, padded container (a panel, a list item).
- `.wf-pill` / `.wf-chip` — a rounded tag or filter; add `.accent` for the accent-filled variant.
- `.wf-muted` — secondary/muted text (or use `<small>`).
- `button.primary` or any element with `[data-primary]` — the accent primary button.

**No decorative shadows.** Mockups read as flat, bordered surfaces; use spacing, borders,
labels, and annotations for separation. Never put `box-shadow`/`filter`/`shadow-*` on a frame,
container, or card.

**Use renderer icons, not visible icon words.** For icon-only buttons or leading icons inside
fields, chips, menu items, and toolbars, write an empty marker such as
`<span data-icon="mail" aria-label="Email"></span>` or `<i data-icon="lock"></i>`. The renderer
replaces it with an SVG sized to the text. Supported names/aliases: `mail`/`email`,
`lock`/`password`, `search`, `plus`/`add`, `x`/`close`, `check`, `chevronDown`/`Up`/`Left`/`Right`,
`dots`/`more`, `chevron`/`caret`/`dropdown` (down chevron), `user`, `settings`, `calendar`,
`bell`, `send`, `edit`, `arrowLeft`, `arrowRight`. Do not put visible words like "email", "lock",
"search", or "more" where the product UI would show an icon.

**Never hard-code colors or fonts.** For any inline border/background/text color, reference a
token: `style="border:1.5px solid var(--wf-line)"`. Tokens: `--wf-ink` (text), `--wf-muted`
(secondary), `--wf-line` (borders), `--wf-paper` (page bg), `--wf-card` (container surface),
`--wf-accent` / `--wf-accent-fg` / `--wf-accent-soft` (brand action), `--wf-warn`, `--wf-ok`,
`--wf-radius`. Never set `font-family` — the renderer owns the handwriting font.

**Lay out with inline `style` flex/grid.** Write the real layout (`display:flex;
flex-direction:column; gap:10px; padding:16px`). Compose the actual product: real labels, real
counts, real dates, real button text grounded in the screen you read — not lorem or gray bars.

**Surface presets — match the real footprint, never default to desktop.** Pick the `surface`:
- `browser`: a web page (gets a browser chrome bar).
- `desktop`: a full desktop app page / app shell.
- `mobile`: a phone screen (only when the work is genuinely mobile).
- `popover`: a small floating menu, dropdown, or inline popover.
- `panel`: a side panel, inspector, or sidebar widget.
A dropdown is a `popover`, not a desktop page. Pick the surface so the footprint is right.

**Modify, don't redesign.** When a change touches an existing screen, reproduce the current
screen's real layout FIRST, then change only the delta. Don't restack the page.

**Before / after must be comparable.** Put the two states as two `frames` in one `wireframe`
block with `label: "Before"` and `label: "After"`. Keep unchanged controls in both states so the
reviewer sees exactly what moved; place the new affordance where the implementation puts it. Use
the same surface and density on both sides. Do NOT bake a "Before"/"After" title into the `html`
— the frame label is the only place the state name belongs.

**Let the surface choose side-by-side vs. stacked.** Frames flow in a wrapping row, so narrow
surfaces (`popover`, `panel`, `mobile`) sit side by side while wide `browser`/`desktop` frames
stack full document width — they're never crushed into a half-width column. Author both
frames with their real `surface`; don't hand-stack a before/after pair into separate blocks.

**Caption each frame when it needs a word.** Set a per-frame `caption` for a muted one-liner
under the frame (e.g. what state it shows or why it changed). Keep it to one sentence; the frame
label (`Before`/`After`) carries the state name, the caption carries the explanation.

**Fill the frame; keep labels short.** Compose enough realistic HTML to fill the surface with
even vertical rhythm; no large empty bands. Keep each label on one line (shorten copy rather than
relying on wrapping); put `white-space:nowrap` on deliberately single-line rows (toolbars,
breadcrumbs, chips, filenames).

**Persistent chrome bars span the full width.** Lay top bars / headers / bottom nav as a single
full-width flex row; push trailing actions right with a `<div style="flex:1"></div>` spacer.

**Loading / skeleton states.** Set `"skeleton": true` on the frame and fill `html` with neutral,
textless placeholder geometry — `<div>`s with `background:var(--wf-line)` and explicit sizes, no
copy.

**Good example — a contacts list, surface `browser`:**

```html
<div style="display:flex;flex-direction:column;gap:12px;padding:16px;height:100%">
  <div style="display:flex;align-items:center;justify-content:space-between">
    <h1>Contacts</h1>
    <button class="primary">New contact</button>
  </div>
  <div style="display:flex;gap:6px">
    <span class="wf-pill accent">All 128</span>
    <span class="wf-pill">Favorites</span>
    <span class="wf-pill">Archived</span>
  </div>
  <div class="wf-card" style="display:flex;flex-direction:column;gap:0;padding:0">
    <div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1.5px solid var(--wf-line)">
      <div style="width:32px;height:32px;border-radius:999px;background:var(--wf-accent-soft)"></div>
      <div style="flex:1"><strong>Jane Cooper</strong><br /><small>jane@acme.co</small></div>
      <span class="wf-pill">Lead</span>
    </div>
  </div>
</div>
```
