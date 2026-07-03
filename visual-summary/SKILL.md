---
name: visual-summary
description: Turn a PR, branch, commit, or git diff into a self-contained interactive HTML recap — file map, diagrams, schema/API summaries, and annotated key-change diffs. Use when the user asks to recap, summarize, or visualize a diff/PR/branch for review, or runs /visual-summary. Renders standalone (CDN libs), opens locally, deploys to Vercel in CI. No external runtime, MCP connector, or hosted renderer.
---

# Visual Summary

Reverse of a plan: summarize a change that already exists so a reviewer grasps its shape
before reading raw diffs. You read the diff and emit **one self-contained HTML file** by
building a `RECAP` JSON object and injecting it into `template.html`. No MCP, no hosted
renderer, no special runtime.

## Steps

1. **Resolve the diff.** Pick the source from the user's argument:
   - PR number → `gh pr diff <n>` (and `gh pr view <n> --json title,headRefName,baseRefName,number`)
   - range/branch/commit (e.g. `main...HEAD`, `HEAD~3..HEAD`, `abc123`) → `git diff <range>`
   - nothing given → `git diff $(git merge-base origin/main HEAD)..HEAD`, or staged/working tree if that's empty
   - a `.patch` file (CI passes one) → read it directly
   Also gather changed-file stats with `git diff --stat <range>` if helpful. Skip recapping a
   tiny, obvious diff — say so and stop.

2. **Read `reference.md`** (sibling file) for the block schema, grounding rule, and security rule.

3. **Build the `RECAP` object**, grounded strictly in the diff (see reference.md — including its
   **Quality bar**). Scope it to the whole work unit/thread, not just the last edit. Lead with a
   `narrative`, add `dataModel`/`apiEndpoint` when schema or routes changed (use a `columns`
   block to put a before/after shape side by side, and endpoint `request`/`responses` examples
   for the JSON explorer), a `fileTree`, a `diagram` only if architecture moved (mermaid or
   `.diagram-*` HTML), and always a `keyChanges` block of 3–8 annotated tabs. Annotate key lines
   with `{ lines: "13-16", label, note }` (numbered markers + range highlight + hover popover;
   `kind:"code"` tabs render as a clean highlighted listing). If the change is **UI-facing**, lead
   with a `wireframe` block (before/after, optional per-frame `caption`) — **read `wireframe.md`
   first** before authoring one. Keep the body lean and redact any secrets. Write it to
   `recaps/<slug>/recap.json` (alongside the HTML, so the intermediate lands in the gitignorable
   output dir — not the repo root).

4. **Inject and write the page:**
   ```sh
   node <skill-dir>/inject.mjs <skill-dir>/template.html recaps/<slug>/recap.json recaps/<slug>/index.html
   ```
   `<slug>` = a short kebab-case name for the change. `<skill-dir>` is this skill's folder.

5. **Show it.**
   - Local: `open recaps/<slug>/index.html` (macOS) so the user sees it. Report the path.
   - CI: the workflow handles deploy + PR comment — just write the file to the path the
     prompt asks for (e.g. `out/index.html`).

## Notes

- The page pulls Mermaid / diff2html / highlight.js / marked from CDN — it needs network to
  render but is otherwise fully standalone and portable. No build step.
- Optional local share link: `vercel deploy recaps/<slug> --yes` (if the user has the Vercel CLI).
- `recaps/<slug>/recap.json` is a throwaway intermediate; the whole `recaps/` dir is git-ignorable
  scratch (intermediate + HTML together) unless the user wants it checked in.
