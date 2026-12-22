# PP2 English Content Audit — Half 1 (files 1–60 of 120, alphabetically sorted)

Audited as a Kenyan PP2 teacher/parent would: every row of every file read completely via a real PHP `fgetcsv()` parse (never naive comma-splitting), question by question, cross-checked against `app/Services/QuestionBankCsvImporter.php` to understand exactly how each column drives the live app.

## 1. Coverage confirmation

- `ls database/csv_imports/pp2_english | sort` produced 120 files; this audit covers sorted positions 1–60, confirmed by diffing the script-generated list against the directory listing.
- All 60 files were parsed end-to-end with a throwaway PHP `fgetcsv()` script (deleted from scratchpad after use) — every single row in every file resolved to exactly 19 fields matching the header; **zero column-count mismatches**, meaning there are no comma-shift bugs (class b) anywhere in this half.
- Files covered:
  - Core numbered lessons: `PP2-ENG-1.1.1` – `1.1.10`, `2.1.11` – `2.1.20` (20 files, 6 questions each = 120 questions)
  - Themed reskin lessons: `PP2-ENG-X.21` – `X.39` (19 files, 6 questions each = 114 questions)
  - Milestone/mastery "campaign" lessons: `PP2-ENG-X.100` – `X.120` (21 files, 3 questions each = 63 questions)
  - Total: 60 files, 297 questions, all read in full.
- A second, independent automated pass (duplicate-option / duplicate-pair / bare-emoji detector written against the same `fgetcsv` output) was run across all 60 files to cross-check the manual read; its findings are folded into Section 2.

## 2. Concrete bugs found

### 2.1 CRITICAL / systemic — headline matching pair silently dropped in all 21 milestone files

**Files affected:** every file in `PP2-ENG-X.100` through `PP2-ENG-X.120` (21 files) — `X.100, X.101, X.102, X.103, X.104, X.105, X.106, X.107, X.108, X.109, X.110, X.111, X.112, X.113, X.114, X.115, X.116, X.117, X.118, X.119, X.120`.

Each of these files' Row 3 is a `matching` question that was authored using `target_count`/`target_word` as an implied first pair, plus `pair_1_left/right` and `pair_2_left/right` as the second and third pairs (`pair_3` is always left blank). For example, `X.101_Dinosaur_Phonics_CVC_101.csv` Row 3:

```
target_count: RAT | target_word: 🐁 | pair_1: CAT/🐱 | pair_2: BAT/🦇 | pair_3: (empty)
```

However, `QuestionBankCsvImporter.php`'s `matching` handler (lines 370–406) only ever reads `pair_1_left/right` through `pair_4_left/right` — it never looks at `target_count` or `target_word` for this question type. The result: **the intended third pair (which is consistently the lesson's own headline vocabulary word) is never imported at all.** The child only ever sees 2 matching pairs instead of 3, and the word the lesson is actually about disappears from its own matching game.

Verified programmatically across all 21 files — every single one has `pair_3` empty while `target_count`/`target_word` hold real content that will be dropped:

| File | Dropped pair (target_count → target_word) |
|---|---|
| X.100 | Mission 100 → Master |
| X.101 | RAT → 🐁 |
| X.102 | Queen 👑 → SHE |
| X.103 | CHEST → 📦 |
| X.104 | ON 🦜 → On Shoulder |
| X.105 | GO → 🚀 |
| X.106 | ROCKET → ROCKETS 🚀 |
| X.107 | SKATE → 🛷 |
| X.108 | WHAT 📦 → Thing |
| X.109 | Hero Boy 👦 → Lifts Car 🚗 |
| X.110 | h-e-r-o → HERO 🦸‍♂️ |
| X.111 | SUB → 🛥️ |
| X.112 | Third Pig 🧱 → Brick House |
| X.113 | CHICKEN → 🐔 |
| X.114 | ON 🪨 → On Rock |
| X.115 | LAMB → 🐑 |
| X.116 | TH → THUMB 👍 |
| X.117 | Phonics → CVC & Digraphs |
| X.118 | SH → SHIP 🚢 |
| X.119 | PP2 English → Graduated 🎓 |
| X.120 | 120 Missions → Completed 👑 |

**Suggested fix (content-side, since this is a CSV audit):** for each of these 21 rows, move the `target_count` value into `pair_3_left` and the `target_word` value into `pair_3_right`, then clear `target_count`/`target_word` (they're not read by the `matching` importer anyway). Alternatively, this could be fixed on the code side by having the importer also treat `target_count`/`target_word` as pair 0 for `matching` rows — but that's outside a read-only CSV audit's remit and should be flagged to engineering separately.

### 2.2 Duplicate/identical multiple-choice options — "tap the trophy" milestone bug (class c)

**Files:** `PP2-ENG-X.100_PP2_English_Super_Master_100.csv` (Row 1), `PP2-ENG-X.119_PP2_English_Grand_Champion_119.csv` (Row 1), `PP2-ENG-X.120_PP2_English_Grand_Champion_120.csv` (Row 1).

All three Row-1 `multiple_choice` questions are "tap the trophy to celebrate" cards where `option_1`, `option_2`, and `option_3` are **all literally `🏆`** — byte-for-byte identical, with no text label on any of them (not even the "correct" one), and `option_4` empty. Confirmed by automated duplicate-scan:

```
[X.100] Row 1: DUPLICATE OPTION '🏆' appears 3 times
[X.119] Row 1: DUPLICATE OPTION '🏆' appears 3 times
[X.120] Row 1: DUPLICATE OPTION '🏆' appears 3 times
```

A 5–6-year-old cannot fail this (any tap "wins" since all three look the same), but it also teaches nothing and is a clear content defect — exactly the "milestone lesson" pattern flagged in prior sibling-book audits.

**Extra wrinkle in X.120:** the prompt text reads *"Tap the GOLDEN GRAND CHAMPION **CROWN** for completing all 120 PP2 English Missions!"* and `prompt_image` is `crown_q1.webp`, but all three options are the trophy emoji `🏆`, never a crown (`👑`). The option emoji doesn't even match what the prompt asks the child to tap.

**Suggested fix:** give each option a distinct, labeled object — e.g. `🏆 Trophy` (correct), `🥈 Medal`, `🎖️ Badge` — and for X.120 specifically use a crown emoji (`👑`) consistent with the prompt and image filename.

### 2.3 Bare-emoji correct answer next to fully-labeled siblings (class a)

**File:** `PP2-ENG-X.112_Underwater_Story_Three_Pigs_112.csv`, Row 1 (`multiple_choice`).

```
prompt: Which pig built the brick house that stood strong?
option_1 (correct): 🧱
option_2: First Pig
option_3: Second Pig
```

The correct answer is a bare brick emoji with no words, sitting next to two fully-worded distractors ("First Pig", "Second Pig"). It doesn't even answer the question asked ("which *pig*") with a pig-related label. The lesson's own Row 3 (`matching`) independently uses the correct phrasing "**Third Pig 🧱**" — that same label should replace the bare `🧱` here.

**File:** `PP2-ENG-X.117_PP2_English_Curriculum_Review_117.csv`, Row 1 (`multiple_choice`).

```
prompt: Which topic did you learn in PP2 English?
option_1: CVC Words
option_2 (bare): 🔤
option_3: Sleeping
option_4: Nothing
```

`option_2` is a bare "abc" emoji with no text, inconsistent with its three fully-worded siblings. Also noted: this row's unused `target_word` column holds a stray leftover value of `1` (harmless — `target_word` isn't read for `multiple_choice` — but it's sloppy leftover data that should be cleared).

### 2.4 Duplicate matching-pair right-side values (class d)

**File:** `PP2-ENG-X.115_Nursery_Rhyme_Plural_Nouns_115.csv`, Row 3 (`matching`).

```
target_word (for LAMB):  🐑
pair_1_right (for LAMBS): 🐑🐑
pair_2_right (for SHEEP): 🐑
```

LAMB and SHEEP are both paired to the identical single-sheep emoji `🐑`, leaving no visual way to tell the two apart (LAMBS → `🐑🐑` is fine and distinct). Note that because of the Section 2.1 bug, the LAMB/🐑 pair is dropped on import anyway, but the SHEEP/🐑 pairing that *does* get imported is still a 1-pair matching game question with content that should be fixed alongside 2.1 (e.g., SHEEP should read "🐑 (adult)" or similar, or just use a different word/emoji entirely).

**File:** `PP2-ENG-X.27_Circus_Clown_TH_Digraph_Juggle.csv`, Row 6 (`sorting`/`matching`).

```
pair_1_right (for Thin):  TH at Start 🎪
pair_2_right (for Thick): TH at Start 🎪
```

Both category labels are byte-for-byte identical because this lesson's circus theme reused the same generic `🎪` tent emoji for every item, instead of the per-item emoji that sibling digraph-position lessons correctly use to keep labels visually unique (compare `PP2-ENG-1.1.7_CH_Digraph...` row 6, which uses distinct 🍟/🪓/🪑 per item, or `PP2-ENG-X.25_Space_Galaxy_CH_Digraph_Search.csv` row 6, same safe pattern). A child cannot tell by sight which "TH at Start 🎪" chip belongs to Thin vs. Thick — a 50/50 guess.

### 2.5 Prompt/content mismatch (class f/g)

**File:** `PP2-ENG-X.39_Letter_Tracing_CVC_Mastery_39.csv`, Row 6 (`sorting`).

```
prompt: Sort CVC words by ending letter sound (-X family)!
pair_1 (BOX):  Starts with B 📦
pair_2 (FOX):  Starts with F 🦊
pair_3 (SIX):  Starts with S 6️⃣
```

The prompt tells the child to sort by **ending** sound, but the actual category labels sort by **starting** letter — a direct contradiction. Worse, the premise doesn't even work: BOX, FOX, and SIX all share the same ending (-X), so "sorting by ending sound" can't distinguish them into three groups in the first place. The prompt text should instead say something like "Sort CVC words by their starting letter!"

## 3. Design/consistency observations

- **Structural soundness confirmed by the column-count check:** every one of the 297 questions in this half parsed to exactly 19 fields via real `fgetcsv()`. No comma-shift corruption, no truncated rows, no encoding-corruption characters (`�`), no stray numeric glyphs substituted for boxed-letter emoji anywhere in this half.
- **Core numbered lessons are clean**, as in every sibling book audited so far: `PP2-ENG-1.1.1`–`1.1.10` and `2.1.11`–`2.1.20` (20 files, 120 questions) have correctly indexed `correct_answer`, sensible same-word-family distractors, consistent emoji+word pairing on every `sorting` pair, and no duplicates.
- **Themed reskins X.21–X.39 (19 files) are also clean** — this is a notable departure from prior sibling books where "X-series" filenames were "the near-exclusive source of defects." Here the 6-question reskin format held up well; all defects in the reskin tier were confined to the single X.27 file above.
- **All defects in this half cluster in the 3-question milestone/campaign tier (X.100–X.120)** and in two isolated reskin files (X.27, X.39, X.112, X.115, X.117) — consistent with the established pattern that milestone/mastery lessons are the highest-risk tier, but the *specific* new failure mode here (the dropped matching pair, Section 2.1) is a structural CSV-authoring/importer mismatch that silently affects every single file in that tier, not a one-off typo.
- **Minor copy smell:** a few `sorting` rows append `"(Alphabetical)"` to a right-side label purely to keep two otherwise-identical tie values textually unique for the underlying game data (e.g. `PP2-ENG-X.24_Pirate_Cove_Sight_Words_Map.csv` row 6: `"3 Letters (Alphabetical)"`; `PP2-ENG-X.32_Underwater_Prepositions_In_On.csv` row 6: `"2 Letters (Alphabetical)"`; `PP2-ENG-X.36_Phonics_Mastery_CVC_Words_36.csv` row 6: `"Short U Vowel (Alphabetical)"`). This is a disambiguation workaround leaking into child-facing copy — a 5–6-year-old has no idea what "(Alphabetical)" means. Low severity but worth a cleanup pass.

## 4. Quality verdict

The first half of PP2 English is, on the whole, solidly built: every one of the 20 core numbered lessons and 19 of the 20 themed reskin lessons read like a careful teacher wrote them — consistent phonics logic, sensible distractors, correctly indexed answers, and clean CSV structure with zero comma-shift or encoding damage anywhere in 297 questions. The real risk is concentrated almost entirely in the 21-file milestone/campaign tier (X.100–X.120), where a structural mismatch between how these CSVs encode their `matching` question's third pair (via `target_count`/`target_word`) and how the importer actually reads `matching` rows (only `pair_1`–`pair_4`) means every single milestone lesson's matching game silently loses its own headline vocabulary word on import — a systemic, app-wide defect rather than a typo, and the single highest-priority fix to come out of this half. Layered on top of that are the now-familiar milestone-lesson symptoms (duplicate "tap the trophy" options with zero text in three separate files, one crown/trophy prompt-image mismatch, two bare-emoji correct answers sitting next to fully-labeled siblings, and two matching rows with visually duplicate right-side labels). None of this is content a parent would call "wrong" in the sense of teaching an incorrect fact, but several of these are "a 5-6 year old literally cannot tell what to tap" bugs, and the dropped-pair issue means some milestone lessons are quietly teaching less than they appear to.
