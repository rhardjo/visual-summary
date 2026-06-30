# visual-diff (standalone)

Turn a PR, branch, commit, or diff into a **self-contained interactive HTML recap** —
file map, architecture diagram, schema/API summaries, and annotated key-change diffs.

A from-scratch take on [BuilderIO's `visual-recap`](https://github.com/BuilderIO/skills/tree/main/skills/visual-recap),
**without the Agent-Native runtime**. BuilderIO emits MDX that only renders in their hosted
Plan UI (needs the `@agent-native/core` CLI + a Plan MCP connector). This version emits one
plain HTML file that renders anywhere (Mermaid / diff2html / highlight.js / marked from CDN).

- **Local:** the skill writes `recaps/<slug>/index.html` and opens it. No CLI, no MCP, no bridge.
- **Per-PR (CI):** a GitHub Action runs the skill on the PR diff, deploys the HTML to Vercel,
  and comments the preview URL.

## Contents

```
visual-diff/                   # the skill — copy to your repo's .claude/skills/
  SKILL.md                     #   instructions
  reference.md                 #   RECAP block schema + grounding/security rules
  template.html                #   dumb HTML renderer (all CSS + CDN libs baked in)
  inject.mjs                   #   injects the RECAP JSON into the template
  sample-recap.json            #   fixture exercising every block (also the renderer test)
.github/workflows/visual-diff.yml    # per-PR workflow
```

## Local use

1. Copy `visual-diff/` into `.claude/skills/visual-diff/` in your repo (or `~/.claude/skills/`).
2. In Claude Code: `/visual-diff <pr-number | range | commit>` — e.g. `/visual-diff HEAD~3..HEAD`
   or `/visual-diff 482`. With no argument it recaps your branch vs `origin/main`.
3. The recap opens in your browser.

## Per-PR use (GitHub Actions + Vercel)

1. Commit `visual-diff/` to `.claude/skills/visual-diff/` and the workflow to
   `.github/workflows/visual-diff.yml`.
2. Create a Vercel project (`vercel link` once locally is the easy way to get the IDs).
3. Add these repo **secrets** (Settings → Secrets and variables → Actions):
   - `ANTHROPIC_API_KEY` — runs the skill in CI
   - `VERCEL_TOKEN` — from Vercel account settings
   - `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` — from `.vercel/project.json` after `vercel link`
4. Open a PR. The action posts (and updates on each push) a comment with the recap URL.

Fork PRs are skipped — GitHub doesn't expose secrets to them.

## Test the renderer (no LLM)

```sh
node visual-diff/inject.mjs visual-diff/template.html visual-diff/sample-recap.json /tmp/recap.html
open /tmp/recap.html
```

You should see every block render: file tree, Mermaid diagram, data-model + API tables, and
two key-change tabs (a split diff with an annotation, and annotated new code).

## Deliberately not included

- **Wireframes** — BuilderIO renders mock UI from the diff; high effort, low fidelity for a
  recap. Add later if UI-diff recaps prove worth it.
- **MDX + a hosted renderer** — the complexity this version exists to avoid.
