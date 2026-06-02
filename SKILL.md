---
name: one-pager-deck
description: >-
  Create a beautiful single-page project introduction poster (one-pager) that a
  first-time viewer can understand at a glance — with the project name, one-line
  pitch, problem definition, solution approach, key tech stack, plus scannable QR
  codes for the live demo and the presentation slides. The skill reads an existing
  project folder (proposal docs, README, codebase) to draft the content, asks the
  user to confirm/fill the fields and the demo/slides links, lets them pick a design
  template, then renders a polished HTML + print-ready PDF + high-res PNG. ALWAYS use
  this skill when the user wants a "one-pager", "원페이저", a project intro poster,
  데모데이/해커톤 포스터, "프로젝트 소개 한 장", "project one pager", "demo day poster",
  a project summary sheet with QR codes, or anything that turns a project into a single
  shareable poster — even if they don't say the exact word "poster".
metadata:
  author: sunwoong
  version: 1.0.0
---

# One-Pager Deck

Turn a project into a single, self-explanatory poster. The goal that drives every
decision: **someone who has never heard of this project should understand what it is,
why it matters, and how to try it — in under 30 seconds of looking at one page.**

The poster always carries this core information:

- **Demo link + QR** and **Slides link + QR** (so a viewer can act immediately)
- **Project name** and a **one-line pitch** (한줄 소개)
- **Problem definition** (문제 정의) — what pain exists
- **Solution approach** (문제 해결 방식) — how this project solves it
- **Key technologies** (주요 기술)

### Make it genuinely informative — not a name + blurb

A poster that only lists name, pitch, and a few bullets leaves a stranger guessing
*how it actually works*. The templates are built around extra blocks that close that gap,
and you should fill them by default whenever the source supports it:

- **How it works (어떻게 동작하나요)** — a 3-step flow (입력 → 처리 → 결과). This is the single
  highest-value block for first-time comprehension; never leave it as sample text. Derive the
  steps from the architecture/README/pipeline.
- **Impact / 핵심 효과** — 2-3 metric cards (a big number + label). Use real numbers the source
  gives you (e.g. "10시간→수분", coverage %, # of integrations). If the project is pre-metrics,
  use concrete *capability* facts instead (e.g. "1+2 멘토 조합", "2단계 필터링") rather than inventing data.
- **이런 분께 (target users)** — who it's for, as short chips.
- **차별점 (differentiation)** — 1-2 lines on what makes it different from the obvious alternative.

Aim for substance over sparseness: 3 specific bullets beat 1 vague one. Compress, don't pad —
every line should teach the stranger something. Team, event, and screenshots are optional flavor
on top of this.

## Quick help (print when triggered)

```
One-Pager Deck

  I'll build a single-page project poster (HTML + PDF + PNG) with demo/slides QR codes.

  Steps:
    1. Analyze your project folder (proposal, README, code) to draft the content
    2. Confirm the details with you + collect the demo & slides links
    3. Pick a design template (aurora / midnight / paper / pop)
    4. Generate QR codes, render the poster, and visually review it
```

Then go to Step 1. Do not skip the analysis step — the whole value is that the poster is
grounded in the real project, not invented.

---

## Step 1 — Find and analyze the project

Identify the project folder. If the user named one, use it; otherwise ask "어떤 프로젝트
폴더로 만들까요?" and list plausible candidates in the working directory.

Then mine it for the required fields. Read the highest-signal sources first:

- **Proposal / 기획서 / RFP / 제안서** (`.md`, `.pdf`, `.docx`, `.pptx`, `.hwp`) — usually
  states the problem, solution, and goals directly. This is the richest source.
- **README** at the repo root — name, pitch, features, tech, often the demo link.
- **package.json / pyproject.toml / requirements.txt / Cargo.toml / go.mod** — the real
  tech stack, not the aspirational one.
- **Code layout** — top-level dirs and entrypoints reveal the architecture and stack.

For a large or unfamiliar folder, delegate the sweep to a subagent (Explore or
general-purpose) so you get a structured summary instead of reading everything inline.
Ask it to return, in the project's own language: project name, one-line pitch, problem,
solution approach, key features, detected tech stack, and any demo/slides URLs found.

Produce a **draft** of every field. Mark anything you could not find as `(확인 필요)` —
you will ask about exactly those in the next step rather than inventing them.

**Language:** default to the language of the source material (Korean for Korean projects).
If unclear, ask. Keep the UI labels in that language too.

---

## Step 2 — Confirm and fill the content with the user

The poster is only as good as its facts, so confirm rather than assume. Use
`AskUserQuestion` (batch related items) to lock down the fields. Lead with what you drafted
so the user is editing, not writing from scratch:

> "초안을 잡아봤어요. 맞는지 확인하고 빈 칸만 채워주세요."
> - 프로젝트명 / 한줄 소개
> - 문제 정의 (2–3줄)
> - 해결 방식 (2–3줄)
> - 핵심 기능 (선택)
> - 주요 기술

**The two links are required for the QR codes — always ask explicitly:**

- **데모 링크 (demo URL):** the live demo / deployed app / video.
- **발표자료 링크 (slides URL):** Google Slides, PDF, Notion, etc.

If a link genuinely doesn't exist yet, offer to (a) leave a "준비 중" placeholder card with
no QR, or (b) point the QR at the GitHub repo instead. Never fabricate a URL — a QR that
goes nowhere is worse than no QR.

Keep copy **poster-tight**: a one-pager rewards short, punchy lines over paragraphs. If the
source is verbose, compress it to scannable bullets and confirm the compression.

---

## Step 3 — Pick a design template

Scan the bundled templates so the list is never stale:

```bash
ls -1d ~/.claude/skills/one-pager-deck/templates/*/
```

Present the options (use `AskUserQuestion`). The four shipped templates:

| Template | Vibe | Best for |
|----------|------|----------|
| `aurora`   | Modern light SaaS, indigo→violet gradient, soft cards | Most projects; clean & friendly default |
| `midnight` | Dark developer, neon cyan/blue, mono details | Dev tools, infra, AI/ML, anything "techy" |
| `paper`    | Minimal editorial, serif headings, lots of whitespace | Research, fellowships, serious/academic tone |
| `pop`      | Bold hackathon energy, huge type, warm gradient | Demo days, hackathons, student showcases |

If the user has brand colors, a logo, or a font in mind, take them — you can override the
CSS variables (`--c1/--c2`, accent, fonts) or drop a logo into the header after copying the
template. Don't block on this; it's optional polish.

---

## Step 4 — Assemble the poster

Set up a project directory next to the source (or wherever the user wants):

```bash
mkdir -p {out}/one-pager/images
```

**4a. Generate the QR codes** with the bundled script (pure-Python `segno` via `uv`, no
install step). Use a dark, high-contrast color so it scans reliably on a light card — never
a light QR on a light background:

```bash
uv run --with segno ~/.claude/skills/one-pager-deck/scripts/qr.py \
  "{DEMO_URL}"   {out}/one-pager/images/qr-demo.png   10 "#1a1c2e"
uv run --with segno ~/.claude/skills/one-pager-deck/scripts/qr.py \
  "{SLIDES_URL}" {out}/one-pager/images/qr-slides.png 10 "#1a1c2e"
```

The templates reference exactly `images/qr-demo.png` and `images/qr-slides.png` — keep those
filenames. If a link is omitted, skip its QR and adjust that card per Step 2.

**4b. Copy the chosen template** to `poster.html` and fill it in:

```bash
cp ~/.claude/skills/one-pager-deck/templates/{template}/template.html {out}/one-pager/poster.html
```

Each template is a complete, render-ready poster with realistic sample content and regions
marked by `EDIT:` comments. Fill every one — they map to the informative structure above:
`EDIT:team`, `EDIT:name`, `EDIT:oneliner`, `EDIT:demo`, `EDIT:slides`, `EDIT:flow` (the 3-step
how-it-works), `EDIT:problem`, `EDIT:solution`, `EDIT:metrics`, `EDIT:features`,
`EDIT:audience` (이런 분께), `EDIT:diff` (차별점), `EDIT:tech`, `EDIT:footer`. Replace the text
inside each region with the confirmed content, and update each link's `href` and the visible
URL label. Treat the template as a strong starting point, **not a cage** — the brief is
"자유 포스터 형식", so add an architecture strip or screenshot if it helps. Just keep it to one
page, keep the five core elements, and don't ship a block still showing the Nimbus sample text.

For a **missing link** (e.g. slides not ready), don't fabricate a URL: swap that QR card's
`<img>` for the `.qr-ph` dashed placeholder box ("준비 중 / COMING SOON") and label it accordingly.

Canvas is **1000 × 1500 px** with `overflow:hidden`, so content that runs long gets clipped.
The renderer **auto-detects** the canvas size from the poster's `@page` rule, so if you need
more room just raise the height in two places that must stay in sync — `@page { size: 1000px <H>px }`
and `.poster { height: <H>px }` — and the PDF/PNG follow automatically (no flag needed). Prefer
trimming copy over growing the page.

---

## Step 5 — Render

```bash
node ~/.claude/skills/one-pager-deck/scripts/render.js {out}/one-pager/poster.html
```

This produces three deliverables in `{out}/one-pager/dist/`:

- `one-pager.html` — fully self-contained (QR + assets inlined as base64); send to anyone.
- `one-pager.pdf` — single page, exact poster size; print-ready.
- `one-pager.png` — 2× high-resolution image (2000 × 3000) for Slack/slides/thumbnails.

Rendering uses headless Chrome already on the machine — no npm install. The poster's canvas
size is read automatically from its `@page` rule, so a taller poster just works. If Chrome
lives somewhere unusual, set `CHROME_PATH`. You can still override with `--h <H>`/`--w <W>` if needed.

---

## Step 6 — Visual review (don't skip)

Read `dist/one-pager.png` with the Read tool and judge it as a first-time viewer would.
Check, and fix in `poster.html` then re-render, until it's clean:

- **Overflow / clipping** — any text cut off at the bottom or right edge? Trim copy or grow
  the canvas (Step 4 note).
- **Contrast & legibility** — QR codes dark-on-light and crisp; body text readable; the
  one-liner not competing with the title.
- **Balance** — content fills the page without a large dead zone above the footer, and
  without feeling cramped. Adjust section spacing or copy length.
- **Correctness** — the five core elements are all present; links and labels match what the
  user confirmed; both QRs actually point where intended.
- **Wrapping** — the title and one-liner break gracefully (no single orphaned syllable).

Iterate a few times if needed. Only present the result once it reads cleanly.

---

## Step 7 — Deliver

Tell the user what they got and how to use it:

- The three files in `dist/` and what each is for.
- `one-pager.html` is self-contained — share it directly.
- To tweak later: edit `poster.html` and re-run the render command.
- Offer quick follow-ups: swap template, adjust colors/logo, change a link (re-run the QR
  command for that link), or shorten/expand a section.

## Troubleshooting

- **QR won't scan** — too small or low contrast. Re-generate with a darker color and ensure
  the card background is light; bump the `scale` arg (e.g. `12`).
- **`uv` not found** — install `segno` directly (`pip install segno`) and run `qr.py` with
  plain `python3`.
- **Blank / wrong-size PNG** — confirm the `@page size`, `.poster height`, and `--h` flag all
  agree; check the source HTML opens correctly in a browser first.
- **Fonts look like fallback** — templates pull Korean/Latin fonts from Google Fonts at render
  time; if offline, the render still succeeds with system fonts (slightly different look).
- **Garbled text where a comment should be** — an HTML comment must not contain the `-->`
  sequence in its body; that closes the comment early. Keep notes plain.
