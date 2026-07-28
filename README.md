# Throughday

> Turn any markdown plan into a calm, local-first learning companion — day-by-day focus, progress tracking, and a MacBook notch widget.

**Throughday** opens a markdown file and, if it recognizes a day-by-day/week-by-week study plan (or a plain GFM checklist) inside, turns it into an interactive course: a focused "today" view, a course calendar, progress you can check off, per-day notes, real dates, and a live widget that sits in the MacBook notch. Files stay yours — everything is plain markdown on disk, no cloud, no lock-in.

> ⚠️ Early-stage / work in progress. Built and iterated in the open.

<!-- Add screenshots to docs/ and reference them here:
![Today view](docs/today.png)
![Course calendar](docs/course.png)
-->

## Why

Long self-study roadmaps (think a 12–16 month DevOps plan) live and die by two things: seeing your progress, and knowing what to do *today*. Most people keep these plans as a markdown file and then never look at them. Throughday makes that file the source of truth and wraps a daily habit loop around it — without moving your data into yet another cloud app.

## Features

- **Reads any markdown.** A recognized day-by-day plan *or* a GFM checklist (`- [ ]`) becomes a trackable course; anything else opens as a clean reading view.
- **Three modes** (⌘1 / ⌘2 / ⌘3): **Today** (one day in focus), **Course** (calendar / list), **Text** (read *or edit* the file).
- **Progress tracking** — check items off, per-section and overall progress, jump to the current item.
- **Checklists** — any markdown with `- [ ]` / `- [x]` task lists is trackable; toggling in the app writes the checkbox back into the file.
- **Editing with write-back** — edit the markdown in-app; changes auto-save to disk (with multi-level ⌘Z undo). Files stay the source of truth.
- **Multiple files** — recent-files list, each file keeps its own progress.
- **Real dates** — set a start date and days map onto the calendar (5 study days/week, weekends skipped).
- **Per-day notes**, kept locally alongside your progress.
- **Notch widget** — the current day + progress live in the MacBook notch, expand on hover, mark done in one click.
- **Local-first** — progress in `~/Library/Application Support/Throughday/`, your plan stays a plain `.md`.

## How it works

The UI is decoupled from any specific plan format by a small **adapter** layer:

```
markdown → parseAny() → picks the highest-confidence adapter → NormalizedPlan → UI
```

- `NormalizedPlan → PlanSection[] (nested) → PlanItem[]` — one shape the whole UI renders (`src/core/model.ts`).
- Adapters (`src/core/adapters/`): `devops` (the day-by-day format used by the sample), `generic` (any markdown with GFM `- [ ]` checklists), `raw` (fallback markdown reader).
- `NormalizedPlan.hasSchedule` decides whether the calendar shows.

Try it on the included [`examples/devops-daily-plan.md`](examples/devops-daily-plan.md).

## Getting started

Requires Node.js 20+.

```bash
npm install
npm run dev        # launches the app (Vite + Electron)
npm test           # parser unit tests
npm run build:mac  # produces an unsigned .dmg in release/
```

### macOS note (unsigned builds)

Builds are **unsigned** (no Apple Developer ID). On recent macOS, Gatekeeper may block or quarantine an unsigned app. For local development the `predev` script strips the quarantine flag from the bundled Electron binary automatically. For a built `.dmg`, remove quarantine once after install:

```bash
xattr -dr com.apple.quarantine /Applications/Throughday.app
```

## Writing a plan it understands

The bundled adapter recognizes a format like:

```markdown
## МОДУЛЬ 1. Linux (weeks 2–12, Д6–60)

### Неделя 2 — filesystem
- **Д6 [Т]** Topic of the day. — Source 1 + Source 2.
- **Д7 [П]** Another day. — Source.
```

- `## МОДУЛЬ N. Title` → module, `### Неделя …` → week, `- **ДN [type]** topic — sources` → a day.
- Types: `[Т]` theory, `[П]` practice, `[Т+П]` mixed, `[—]` buffer. Ranges like `Д41–43` expand.

Or just use a plain checklist — any headings + GFM task lists work:

```markdown
# My plan

## Week 1
- [x] Set up the environment
- [ ] Read the docs
- [ ] Build a prototype
```

Headings become sections, `- [ ]` / `- [x]` become trackable items, and checking one off writes back into the file.

## Roadmap

- [x] Per-file progress + recent files (multiple plans)
- [x] Generic adapter: any markdown with headings + `- [ ]` task lists
- [x] Edit mode — check off / edit writes back to the `.md`
- [ ] Streaks, stats, projected finish date
- [ ] Adaptive rescheduling (fall behind → the plan shifts)
- [ ] Cross-platform (Windows / Linux)

## Tech stack

Electron · React · TypeScript · Vite · Vitest · electron-builder. Fonts: IBM Plex Sans/Mono, Newsreader.

## Contributing

Issues and PRs welcome. Keep the core local-first and format-agnostic. Run `npx tsc --noEmit && npm test` before opening a PR.

## License

[MIT](LICENSE) © Alexander Degtyar
