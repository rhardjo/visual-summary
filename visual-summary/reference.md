# RECAP block reference

The recap is one JSON object — `RECAP` — injected into `template.html`. The template
renders it; you only author the JSON. Build it **mechanically from the actual diff**.

## Top-level shape

```jsonc
{
  "title": "string, < 70 chars, what the change does",
  "brief": "string, 1–3 sentences",
  "repo": "owner/name",        // optional
  "base": "main", "head": "feat/x", // optional refs
  "pr": 482,                    // optional PR number
  "blocks": [ /* ordered blocks, see below */ ]
}
```

Recommended block order: `wireframe` (if the change is UI — lead with it) → `narrative` →
`dataModel`/`apiEndpoint` or `columns` (if schema/API changed) → `fileTree` → `diagram` (if
architecture moved) → `keyChanges` (always, last). Omit any block that has nothing real to
show. Aim for a lean body, not every line of the diff.

See **Quality bar** at the bottom for the substance/scope discipline that keeps a recap
reviewable.

## Blocks

**narrative** — outcome-first prose. Markdown (incl. headings, lists, `code`).
```jsonc
{ "type": "narrative", "markdown": "## What changed\n..." }
```

**fileTree** — the footprint. `change` ∈ `added|modified|removed|renamed`.
```jsonc
{ "type": "fileTree", "files": [ { "path": "src/x.ts", "change": "modified", "note": "optional" } ] }
```

**wireframe** — hand-drawn mockup of a UI change. One frame = single screen; two = before/after.
Author only the semantic HTML of each screen — **read `wireframe.md` first** (helper classes,
`data-icon` markers, `--wf-*` tokens, surfaces). `surface` ∈ `browser|desktop|mobile|popover|panel`.
Optional per-frame `caption` renders as a muted line under the frame. Wide surfaces
(`browser`/`desktop`) stack full-width with bold `Before`/`After` labels; narrow surfaces
(`mobile`/`popover`/`panel`) sit side by side.
```jsonc
{ "type": "wireframe", "heading": "UI", "frames": [
  { "label": "Before", "surface": "browser", "html": "<div style=\"padding:16px\">…</div>",
    "caption": "muted one-liner describing this state" },
  { "label": "After",  "surface": "browser", "html": "<div style=\"padding:16px\">…</div>", "skeleton": false } ] }
```

**diagram** — architecture/data-flow, only when structure moved. Two forms:
- **Mermaid** — quick graph: `{ "type": "diagram", "mermaid": "graph LR\n  A --> B" }`.
- **HTML** — a two-panel/layered before→after using `.diagram-*` primitives, themed by the
  `--wf-*` tokens and roughened like a wireframe. Author plain HTML with **inline `style`**
  flex/grid (no `<style>`/`<script>` — they're stripped) and the helper classes
  `.diagram-panel` / `.diagram-card` / `.diagram-node` / `.diagram-box` (bordered containers),
  `.diagram-pill` (a chip; add `.accent` / `.ok` / `.warn`), `.diagram-muted`.
```jsonc
{ "type": "diagram", "heading": "Auth flow", "html": "<div style=\"display:flex;align-items:center;gap:16px\"><div class=\"diagram-node\">Client</div><div class=\"diagram-pill\">x-api-key</div><div class=\"diagram-node accent\">verifyApiKey</div><div class=\"diagram-node\">api_keys</div></div>" }
```
Use HTML diagrams for structural before/after; don't use a diagram as a stand-in for rendered
UI — UI changes belong in a `wireframe`.

**dataModel** — schema/migration result. One entry per entity; `was` holds the prior value.
```jsonc
{ "type": "dataModel", "entities": [
  { "name": "api_keys", "change": "added",
    "fields": [ { "name": "id", "type": "uuid", "change": "added", "was": "optional prior type" } ] } ] }
```

**apiEndpoint** — one changed route/action. `params`/`response` rows carry `change` + `was`.
Optional `request` and `responses[]` hold example bodies as **JSON strings** (each a single
valid JSON value) — they render in a collapsible JSON explorer; an unparseable body falls back
to raw text. Give each response its own `status`/`label` rather than cramming shapes together.
```jsonc
{ "type": "apiEndpoint", "method": "POST", "path": "/uploads", "change": "modified",
  "params":   [ { "name": "x-api-key", "type": "header string", "change": "added" } ],
  "response": [ { "name": "401", "type": "invalid key", "change": "added" } ],
  "request":  "{ \"file\": \"logo.png\", \"size\": 20481 }",
  "responses": [
    { "status": "201", "body": "{ \"id\": \"up_8fc\", \"url\": \"/files/up_8fc\" }" },
    { "status": "401", "label": "invalid key", "body": "{ \"error\": \"invalid_api_key\" }" } ] }
```

**columns** — side-by-side comparison of **structured** blocks (the before/after headline for
schema or contract changes). Each column has a `label` and `blocks[]` of nested blocks
(commonly two `dataModel`s or two `apiEndpoint`s). For **code** before/after use a `keyChanges`
diff instead; for **UI** use before/after `wireframe` frames.
```jsonc
{ "type": "columns", "heading": "Sessions table", "columns": [
  { "label": "Before", "blocks": [ { "type": "dataModel", "entities": [ /* old shape */ ] } ] },
  { "label": "After",  "blocks": [ { "type": "dataModel", "entities": [ /* new shape */ ] } ] } ] }
```

**keyChanges** — 3–8 tabs, the heart of the recap. Each tab is a `diff` or `code`.
```jsonc
{ "type": "keyChanges", "tabs": [
  { "label": "uploads.ts", "kind": "diff", "filename": "src/routes/uploads.ts",
    "summary": "one line: what changed & why",
    "mode": "split",                     // "split" (default) or "unified"
    "diff": "diff --git a/... full unified-diff text including @@ hunks ...",
    "annotations": [ { "lines": "5", "side": "after", "label": "Stack-aware", "note": "what this line does" } ] },

  { "label": "verifyApiKey.ts", "kind": "code", "filename": "src/auth/verifyApiKey.ts",
    "language": "typescript",
    "summary": "new file: ...",
    "code": "raw source of the new/added block",
    "annotations": [ { "lines": "13-16", "label": "Lookup", "note": "spans a range; markdown ok" } ] } ] }
```

- Use **`kind: "diff"`** for changed files — paste the real unified diff (diff2html renders it side-by-side).
- Use **`kind: "code"`** for newly added files / large new blocks where a one-sided diff adds nothing.
  Code tabs render as a **clean line-numbered, syntax-highlighted listing** (no +/− gutter); line
  numbers run 1..N over the code you provide.
- Keep each tab's diff/code under ~150 lines — trim to the meaningful hunks.
- **`annotations`** are numbered in order (①②③…) and render the same on diff and code tabs: a
  highlight band over the line range, a numbered gutter pip on the first line, and a hover popover
  showing `LINE n` / `LINES a–b`, the optional **`label`** (bold), and the **`note`** (markdown).
  - `lines` is a 1-based ref against that tab — a single line `"5"` or an inclusive range `"13-16"`.
  - `side` ∈ `after|before` (default `after`, diff tabs only) — anchor removed-line notes to `before`.
  - `label` is an optional short tag; `note` is the prose.
  - Legacy `{ "line": 7, "text": "…" }` still works (treated as `lines:"7"`, `note`).
  - An annotation whose line isn't in the shown hunk falls back to a notes list below, so nothing is lost.

## Grounding rule (do not break)

Every path, field name, type, endpoint, status code, and line of code in the JSON must come
**directly from the diff** — never inferred, rounded, or invented. If the diff doesn't show it,
it doesn't go in the recap.

## Security

- Redact secrets/keys/tokens/credentials — never transcribe them into `code`, `diff`, or prose,
  even if they appear in the diff.
- For private repos, only produce/host the recap where the user has said that's acceptable.

## Quality bar

**Scope the whole work unit.** When recapping after work already happened in a thread, cover
the whole change — original implementation, later fixes, tests, follow-ups — not just the last
edit. Exclude unrelated pre-existing dirty work. If scope is ambiguous, state the assumption.

**Do a surface/state inventory first.** Before authoring, list the changed routes, components,
popovers/dialogs, role/access states, empty/error states, and shared abstractions in the diff.
Every meaningful item gets a block or is intentionally omitted (tiny, redundant, not visible).

**Recaps must be substantial, but lean.** Not a single wireframe + one sentence; not a diff
dump either. The visual/structural headline (wireframes, `dataModel`, `apiEndpoint`, `columns`,
`diagram`) PLUS implementation evidence (a `fileTree` and 3–8 annotated `keyChanges` tabs).

**Canonical shape:** UI wireframes → short narrative → `dataModel`/`apiEndpoint`/`columns` →
`fileTree` → `keyChanges`. Budgets: 3–8 key-change tabs, ≤~150 lines/tab, title ≤70 chars,
brief 1–3 sentences.

**Keep the body lean.** No boilerplate intro/disclaimer/provenance prose, no "this is an aid,
still review the diff", no "N files changed" block — the title, brief, and `fileTree` carry
that. Add prose only when it tells the reviewer something structural blocks don't.

**Before/After is the headline.** `columns` for structured comparisons (schema/contract),
`keyChanges` diff for code, before/after `wireframe` frames for UI.

- GOOD: a 25-file auth change — before/after login wireframe, two-paragraph narrative, a
  diff-aware `dataModel`, an `apiEndpoint` for the new route, a `fileTree`, and 5 annotated tabs.
- BAD: one giant unsegmented diff with no summaries; or a 40-file change as one wireframe + one
  sentence + a file list that forces the reviewer back into the raw diff.
