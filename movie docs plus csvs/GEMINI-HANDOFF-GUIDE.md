# 🎨 GEMINI MOVIE IMAGES — HANDOFF GUIDE FOR NEXT SESSION

## ⚠️ PREREQUISITE — do this BEFORE running any script in this guide
The automation connects to an already-running Chrome via CDP — it does not launch Chrome
itself. Before running `gemini_questions_loop.sh` (or any `_build/*.js` script here), open
a terminal and run:
```
chrome.exe --remote-debugging-port=9222
```
Then in that Chrome window, make sure you're logged into a Google account with Gemini access
(the script waits up to 10 minutes for you to log in if needed, then proceeds on its own).
**Never close the boss's personal/main Chrome** — this must be a separate Chrome window/profile
dedicated to this automation. If the script says `FATAL: ... ECONNREFUSED` or "ghost" connection
errors, use `http://127.0.0.1:9222` (not `localhost`) — IPv6 resolution issues cause this.

---

## ✅ PHASE 1 COMPLETE: MOVIE IMAGES (2,491/2,491 — verified, zero gaps)
Movie images are DONE. Do not regenerate any `mov_*.png` file.
**NOTE (Nov 23):** all `mov_*.png` files were MOVED out of `images/` into `movie images/<subject>/` (21 folders). `images/` now holds question images ONLY — your progress counter is unaffected.

---

# 🆕 PHASE 2 MISSION: QUESTION IMAGES (9,916 unique files)

## 🚨 DEC 7 CORRECTION — the old PPP/PP1/PP2 manifests were WRONG, now fixed
The 9 Playgroup-tier manifests (ppp/pp1/pp2 × cre/eng/math) were built from stale
`database/csv_imports/` content that does NOT match the real movies. The ~4,150 images
already generated from those old manifests were DEAD (never used) — they have been moved
to `images/_archive_dead_pp_tier_legacy/` (not deleted, just out of the way).
All 9 PP-tier manifests were **rebuilt from the correct, movie-aligned source**
(`movie docs plus csvs/<subject> csv questions v2.csv`) — same filenames in `manifests/v2/`,
just correct content now. **Grade 1-3 (12 subjects, 7,488 images) were NEVER affected — those
were always built from the correct v3 CSVs and are 100% done, do not touch.**
New real target: **9,916 unique** (2,428 PP-tier + 7,488 Grade-tier, already on disk).
Run order now starts with **ppp math first** (needed for the pilot movies 1-5).

Generate **square quiz images** via Gemini (Chrome automation) and save them to:
```
C:\xampp\htdocs\kid\movie docs plus csvs\images\
```

## THE JOB QUEUE (all rebuilt & verified)
21 manifests in `manifests/v2/*question images manifest.csv`:

| Group | Jobs | Filenames | Source |
|---|---|---|---|
| PPP-PP2 (9 subjects) | **4,154** | descriptive names (`master_sun.webp`, `pgc2_q1_m1.webp` etc.) | LIVE app CSVs in `database/csv_imports/` — names MUST match exactly |
| Grades 1-3 (12 subjects) | **7,488** | `g1c_q1_m1.webp` pattern | the 12 v3 question CSVs |
| **TOTAL (UNIQUE)** | **11,642** | | |

Line format: `filename,image,question_type,mission_title,"PROMPT"` — prompt is the last field (quoted).

## ⚠️ DEC 4 UPDATE — 73 late additions (the "comma-shift" rows)
77 app-CSV rows had **unquoted commas inside the prompt**, which shifted every column right —
so their images were queued under garbage names (or not at all). All 77 rows are now FIXED in
`database/csv_imports/` (see `_build/_csv_fix_report.md`, backups in `_build/_csv_backup/`),
the 5 garbage manifest lines were dropped, and **73 correct rows were appended** to the 6
affected manifests (ppp cre/math, pp1 eng/math, pp2 cre/eng/math). The loop target changed
from 11,714 raw lines (unreachable — 140 duplicate refs) to **11,642 unique** and can now
actually terminate. Nothing to redo — just run the loop; it resumes and generates the 73.

## READY-TO-RUN SCRIPTS (battle-tested on the movie batch)
| File | Purpose |
|---|---|
| `_build/gemini_questions_connect.js` | Generator for question manifests. Same proven pipeline: CDP 127.0.0.1 → login wait (10 min) → 40/run → blob canvas-download → resume-safe. |
| `_build/gemini_questions_loop.sh` | Self-healing wrapper: 15-min cap, 30s settle, stops at **11,642 unique** (Dec 4: counts unique manifest filenames, not raw lines). Progress = count of non-mov files >10KB in images/. |

### Launch:
```bash
cd "C:/xampp/htdocs/kid/movie docs plus csvs/_build"
sh gemini_questions_loop.sh     # run in background
```

### Progress check:
```bash
find "../images" -maxdepth 1 -type f ! -name 'mov_*' -size +10k | wc -l   # / 9916
```

## ⚠️ TWO NAMING UNIVERSES (critical — do not mix up)
- **PPP-PP2**: filenames come from the app's live CSVs (`database/csv_imports/...`). Some are shared across questions (deduped in manifests — generate ONCE). DO NOT rename them.
- **G1-G3**: `g1c_q1_m1.webp` pattern matching the v3 CSV `prompt_image` column exactly.
- All files are named `.webp` but Gemini saves **PNG bytes** — that's intentional (matches every CSV reference; browsers content-sniff fine). Optional true-convert pass later.

## PROMPT DESIGN (locked — same quality bar as movies)
- Square 1:1, pure white background (#FFFFFF), ONE clear centered subject
- **Pixar eyes everywhere**: "large expressive glossy eyes with detailed irises and bright light highlights, Pixar-quality animation style" — boss's explicit requirement, NO black-dot eyes
- Matching questions: "Three cute friendly objects in a neat horizontal row"
- No text, no letters in any image

## GEMINI DOM FACTS (learned the hard way — verified live)
1. **Generated images** = `img.image.loaded` with **`blob:` URLs** (NOT http/data)
2. **blob: URLs CANNOT be fetched** — use canvas: draw → `toDataURL('image/png')` → base64-decode
3. **Chat input** = `div[contenteditable="true"]`; submit = Enter key
4. **"Image Generation Limit Reached"** label can appear in DOM even after SUCCESS — never use it as failure signal. Real failure = no new `img.image.loaded` within 150s
5. Connect CDP to **`http://127.0.0.1:9222`** (NOT `localhost` — IPv6 ghosts cause ECONNREFUSED)
6. User prompts in history hide in `.user-query-container` leaf elements

## QUOTA / ACCOUNT SWITCHING
Accounts hit image limits (~40-80/day). On all-failures run: boss logs into a fresh account in the SAME Chrome window → relaunch loop → resumes from disk, zero loss.

## 🆕 PHASE 3 MISSION: MOVIE BEAT IMAGES (batches of 20 movies, rolling)

The boss is assembling Capcut movies 20 at a time. The original movie images cover STORY beats only — every movie also needs its interactive/outro beats (title welcome, point-at-it, prayer, great-job, challenge, bye-bye). These come as **batch manifests in `manifests/v3/`**.

**ALL BATCHES ARE BUILT — run the master loop (after Phase 2 questions finish, or alongside):**
```bash
cd "C:/xampp/htdocs/kid/movie docs plus csvs/_build"
sh gemini_all_beats_loop.sh
```
- **66 batches, 6,517 images total** — every movie of every subject gets its missing beats
- Queue order (in `manifests/v3/_BATCHES.txt`): all 21 first-wave batches (m01-m20, curriculum order ppp cre → grade 3 science), then the 45 completion batches (rest of every book)
- Images save into `movie images/<subject>/` (NOT into `images/` — the question counter is untouched)
- Same proven pipeline: CDP 127.0.0.1, 40/run, blob canvas-download, resume-safe — restart any time, it picks up where it left off
- Manifest format: `filename,image,movie_scene,mission_number,mission_title,scene_number,"PROMPT"` — prompt = last quoted field
- Single batch only (if needed): `sh gemini_beats_loop.sh "<manifest name>" "<folder>"`

## CONTEXT (why these matter)
These 11,714 images + 10,475 audio clips (✅) + 2,491 movie images (✅) + 1,287 movie scripts (✅) + 7,488 v3 question CSVs = the complete KiddoQuest media library. After question images: Capcut assembly → app import → LAUNCH.
