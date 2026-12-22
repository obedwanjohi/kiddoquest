# PP2 CRE Content Audit — Full Report

Scope: all 70 CSV files in `database/csv_imports/pp2_cre`. Read-only audit (no files edited, no git commands run).

## 1. Coverage confirmation

All 70 files were opened and every data row read in full, question by question. Methodology: a throwaway PHP script (`fgetcsv()`-based, matching `app/Services/QuestionBankCsvImporter.php`'s own parser) dumped every file's header-mapped fields to a flat text file, which was then read start to finish in four sequential passes (lines 1–500, 500–1000, 1000–1500, 1499–1688 of the dump). A second PHP script cross-checked every row programmatically for column-count mismatches, duplicate multiple-choice options, duplicate matching-pair values, bare-emoji pair values, and missing-apostrophe patterns ("Gods"/"Lords" as standalone words). Spot findings were then re-verified against the raw CSV bytes with `grep -n` to get exact physical line numbers. Both scratch scripts and their output files were temporary and are not part of the repo.

Files confirmed opened (70/70), in catalog order:
`PP2-CRE-1.1.1` through `1.1.10` (10 files), `2.1.11`–`2.1.20` (10), `3.1.21`–`3.1.26` (6), `4.1.27`–`4.1.32` (6), `X.33`–`X.50` (18), `X.51`–`X.70` (20). Total = 70.

Row counts per file were also tallied (see §3) and used to verify the reported X.51–70 format regression quantitatively, not just anecdotally.

## 2. Concrete bugs found

### 2a. Known bugs — confirmed with exact citations

**X.58 "Zeebra" misspelling** — CONFIRMED.
`PP2-CRE-X.58_Safari_Creation_Praise_58.csv`, line 4 (matching question, "Match safari praise!"):
`pair_2_left = "Zeebra 🦓"` (pairs with `"Stripes of Glory"`). Should be **"Zebra"**.

**X.59 "Restively" misused** — CONFIRMED.
`PP2-CRE-X.59_Dinosaur_Ark_Safari_59.csv`, line 4 (matching question, "Match Ark promise!"):
`pair_1_left = "Ark 🪵"` → `pair_1_right = "Restively"`. "Restively" means impatient/restless — the opposite of what's intended (the Ark coming to rest safely). Likely meant **"Resting Place"** or **"Rested Safely"**, tying back to row 1's prompt ("What promise sign did God place after the Ark rested on land?").

**X.60 missing apostrophe in a spoken phrase** — CONFIRMED.
`PP2-CRE-X.60_Pirate_Bible_Treasure_60.csv`, line 3 (speak_repeat): prompt = `"Say out loud: BIBLE IS GODS HOLY WORD!"`, and `option_1`/`target_word` both repeat `"Bible Is Gods Holy Word"`. Should be **"GOD'S HOLY WORD"**. Same file, line 4 (matching): `target_word = "Gods Truth"` has the identical defect — should be **"God's Truth"**.

**Widespread missing possessive apostrophes ("Gods" for "God's")** — CONFIRMED, and the scope is larger than originally flagged (not limited to the X-series):

*In the `lesson_title` column (repeated on every row of the file, so it's user-facing in-app for every question of that lesson):*
| File | lesson_title as written |
|---|---|
| `PP2-CRE-1.1.2_Noah_and_Gods_Promise_Rainbow.csv` | "Noah and **Gods** Promise Rainbow" |
| `PP2-CRE-1.1.4_Jonah_and_Gods_Forgiveness.csv` | "Jonah and **Gods** Forgiveness" |
| `PP2-CRE-1.1.5_Baby_Moses_and_Gods_Protection.csv` | "Baby Moses and **Gods** Protection" |
| `PP2-CRE-1.1.6_Creation_Gods_Wonderful_World.csv` | "Creation **Gods** Wonderful World" |
| `PP2-CRE-3.1.21_The_Holy_Bible_Gods_Word_Guidance.csv` | "The Holy Bible **Gods** Word Guidance" |
| `PP2-CRE-X.37_Space_Starry_Sky_Gods_World_37.csv` | "Space Starry Sky **Gods** World" |
| `PP2-CRE-X.46_Dinosaur_Gods_Creation_Safari_46.csv` | "Dinosaur **Gods** Creation Safari" |
| `PP2-CRE-X.56_Underwater_Gods_Ocean_56.csv` | "Underwater **Gods** Ocean 56" |
| `PP2-CRE-X.61_Space_Gods_Creation_61.csv` | "Space **Gods** Creation 61" |

That is **9 files** with the defect baked into the title (5 of them in the "core" 1.1.x/3.1.x numbered lessons, not just the X-series as originally suspected — scope should be widened accordingly).

*In actual question content (not just the title) — 4 more X-series files:*
- `PP2-CRE-X.51_Space_Praise_and_Worship_51.csv`, line 4: `pair_1_right = "Gods Realm"`.
- `PP2-CRE-X.52_Circus_Clown_Kindness_52.csv`, line 4: `target_word = "Gods Love"`.
- `PP2-CRE-X.56_Underwater_Gods_Ocean_56.csv`, line 4: `target_word = "Gods Waters"`, `pair_1_right = "Gods Life"`, `pair_2_right = "Gods Beauty"` (three instances in one row).
- `PP2-CRE-X.60_Pirate_Bible_Treasure_60.csv` — see above (two instances).

Total: **9 files with the title defect + 4 files with it in question content** (X.56 and X.60 appear in both lists) = **11 distinct files** carrying this defect, well past the "6+" originally estimated. Likely root cause: a slug/filename-safe version of "God's" (apostrophes stripped for filenames) was reused verbatim as the display string in `lesson_title` and in several hand-written content cells, instead of restoring the apostrophe for user-facing text. Note the same book gets it right in many other places ("God's Power", "God's Shelter", "Noah's Ark", "Pharaoh's daughter"), so this isn't a style choice — it's a leak from the slug into display text in these ~11 files. Suggested fix: restore the apostrophe in all `lesson_title` values and in the four content cells listed above.

**Bare-emoji matching values with no words** — CONFIRMED, and found **4 instances** (one more than the "3" originally reported):
1. `PP2-CRE-X.53_Circus_Good_Samaritan_53.csv`, line 4: `pair_1_left = "🤕"` (no word; pairs with "Bandaged"). Every other left/right value in the book pairs a word with an emoji — this one is emoji-only.
2. `PP2-CRE-X.65_Safari_Praise_Safari_65.csv`, line 4: `pair_2_left = "🦒"` (no word; pairs with "Glorify God").
3. `PP2-CRE-X.69_PP2_CRE_Grand_Champion_69.csv`, line 4: `pair_2_right = "💖"` (no word; left side is "Christian Values").
4. `PP2-CRE-X.70_PP2_CRE_Grand_Champion_70.csv`, line 4: `pair_2_right = "🚀"` (no word; left side is "Next Level").

Suggested fix: give each a short label, e.g. "🤕 Hurt Person", "🦒 Giraffe", "💖 Living It Out", "🚀 Keep Growing".

### 2b. New/additional bug — duplicate multiple-choice options

Checked every multiple_choice row in all 70 files for repeated option text (case-insensitive). **Result: zero instances.** This recurring bug class, flagged as a known risk in milestone/review lessons, does **not** appear anywhere in this book. Good news, no fix needed.

### 2c. Duplicate matching/sorting right-side values — confirmed, more widespread than expected

The importer treats CSV `question_type=sorting` rows exactly like `matching` rows (see `QuestionBankCsvImporter.php` line ~121–124: "CSV authors use 'sorting' for pair_N_left/right exercises... structurally identical to 'matching' rows"), and the matching gameplay keys each pair by its **index** (`pair_1`, `pair_2`, `pair_3`), not by comparing text (`createQuestionOptions()`, matching branch, ~line 370–405). That means a duplicate right-side *label* doesn't break the backend scoring — but it does break the game from the **child's point of view**: if two or three right-side tiles are visually/textually identical, the child has no way to tell which specific tile the app considers "correct" for a given left-side item, since they look the same. From a PP2 child's perspective this turns a matching exercise into an unfair guess. Found 7 instances:

1. `PP2-CRE-1.1.3_Daniel_and_the_Brave_Prayer.csv`, line 6 ("Sort Daniel's prayer habits!"): all three rights are literally **"Daily Worship 🙏"** (Morning/Noon/Evening Prayer all map to the identical label).
2. `PP2-CRE-2.1.16_Christian_Living_Love_and_Kindness.csv`, line 7 ("Sort how we shine Jesus' love!"): all three rights are **"Shine Love 🌟"**.
3. `PP2-CRE-4.1.31_Helping_Parents_at_Home.csv`, line 5 ("Sort the helpful home actions!"): rights are "Helpful At Home 🏠", "Helpful At Home 🏠" (identical twice), "Helpful At Home 🍽️" (same text, different emoji — still indistinguishable by label).
4. `PP2-CRE-X.36_Pirate_David_Goliath_Courage_36.csv`, line 5 ("Sort who trusted in what!"): rights are "God's Power 🙏" (×2, identical) and "Human Strength 🛡️".
5. `PP2-CRE-X.36_Pirate_David_Goliath_Courage_36.csv`, line 6 ("Sort the strength choices!"): rights are "God's Power 💖"/"God's Power 🙏" (same text, different emoji) and "Human Strength ⚔️".
6. `PP2-CRE-X.37_Space_Starry_Sky_Gods_World_37.csv`, line 5 ("Sort what God made in space!"): rights are "God Made Galaxy 🌌" (×2, identical) and "God Made Galaxy ☀️" (same text).
7. `PP2-CRE-X.47_Dinosaur_Ark_Animal_Pairs_47.csv`, line 5 ("Sort the animal pairs!"): all three rights are literally **"Two By Two ⛵"**; and line 6 ("Sort who was safe inside!") has "Safe Inside ⛵" (×2, identical) and "God's Shelter ⛵".

Suggested fix: give each right-side label something distinct per pair (e.g. for #1: "Sunrise Prayer", "Midday Prayer", "Night Prayer" instead of three copies of "Daily Worship 🙏").

### 2d. CSV comma-shift check — no real shift found, but a cosmetic defect exists

Per the audit instructions, every row flagged by naive parsing was re-verified with the real `fgetcsv()`-based script. **Result: no actual column-shift bugs exist in any of the 70 files.** All 19 real fields parse correctly even in rows with embedded commas inside quoted fields (e.g. `PP2-CRE-1.1.7_Jesus_Calms_the_Stormy_Sea.csv` row 1, option `"Peace, be still!"`, parses as a single clean field).

However, **26 rows across the 9 files `1.1.1` through `1.1.9`** (all three multiple_choice rows in each of those 9 files) do have a genuine, if harmless, CSV malformation: a stray trailing comma produces either one extra empty 20th column (most rows) or, in one case, too few trailing commas, giving only 10 columns (`1.1.7`, row 1). Because `QuestionBankCsvImporter.php` maps columns by `foreach ($header as $index => $key)` rather than by exact column count, extra/missing *trailing empty* columns are silently ignored/defaulted and cause **no functional import bug** — but it's a sign the CSV template wasn't saved cleanly for those 9 files and is worth tidying for future edits (a human or script re-saving the file with a spreadsheet tool could someday introduce a real shift if a real value ever lands in that stray column).

### 2e. Content/factual accuracy issue — wrong-animal emoji

`PP2-CRE-X.33_Dinosaur_Creation_Praise_33.csv`, line 5 (sorting, "Sort the dinosaur to its feature!"): `pair_3_left = "🐊 Stegosaurus"`, `pair_3_right = "Spiky Back Dino 🐊"`. The emoji used for Stegosaurus throughout is 🐊 (a **crocodile**), not a dinosaur. A Kenyan parent fact-checking this with a child would reasonably object — Stegosaurus should get a dinosaur-style emoji (🦕/🦖), not a crocodile, which risks teaching the child that a crocodile is a dinosaur.

### 2f. Minor grammar note

`PP2-CRE-4.1.27_Praying_to_God_Everyday.csv` — lesson title "Praying to God **Everyday**." "Everyday" (one word) is an adjective ("an everyday chore"); the adverbial phrase meant here is "**every day**" (two words). Low priority but worth a title fix since it's visible in every row's `lesson_title`.

## 3. Design/consistency observations

### The X.51–70 "thinner format" claim — CONFIRMED, with exact numbers

Row counts (data rows, i.e. actual question count) tallied per file:

- **Core lessons `1.1.1`–`4.1.32`** (32 files) and **themed lessons `X.33`–`X.50`** (18 files): every single file has **6 or 7 questions** — 3× `multiple_choice` + 3× `sorting`, plus a bonus `memory_match` (or, in one case, `spot_find`) in roughly a third of them. Richest files (e.g. `1.1.1`, `1.1.2`, `1.1.4`, `1.1.10`, `3.1.22`, `3.1.26`, `X.34`, `X.47`) run 7 questions.
- **`X.51`–`X.70`** (20 files, i.e. **the last 2/7 of this entire 70-lesson book**): every file has exactly **3 questions** — 1× `multiple_choice` + 1× `speak_repeat` + 1× `matching` (itself only 2 pairs, not 3, unlike every `sorting`/`matching` question in the first 50 files). The sole exception is `X.59`, which adds a bonus `memory_match` for 4 total.

So the claim is accurate and, if anything, understates it: it isn't just "thinner," it's a drop from a consistent 6–7 questions (with 3 matching pairs each) down to a flat 3 questions (with only 2 matching pairs) for every one of the last 20 lessons. A child who reaches lesson 51 of 70 experiences a sudden, permanent halving-or-more of content depth for the rest of the book, with no narrative or pedagogical justification visible in the content itself — it reads like these 20 files were generated by a different, abbreviated template pass than files 1–50. Recommend bringing `X.51`–`X.70` up to the same 3 MC + 3 sorting (+ bonus) structure used everywhere else, reusing the same Bible-story/theme content already established for each of these skins in `X.33`–`X.50` (several of `X.51`–`70` are reskins of the same theme/story pairings, e.g. `X.54`/`X.63` are both "Superhero Armor/Faith Shield" reusing `X.41`'s content, `X.58`/`X.65` both reuse the Safari/Creation-Praise material from `X.45`/`X.46`).

### Secondary inconsistency tied to the same 20 files: lesson_title carries a bare mission number

In `X.33`–`X.50`, `lesson_title` is a clean phrase with no number (e.g. "Dinosaur Creation Praise"); the mission number lives only in the filename. In `X.51`–`X.70`, the mission number is baked into the **displayed** `lesson_title` itself (e.g. "Space Praise and Worship **51**", "Circus Clown Kindness **52**", "PP2 CRE Grand Champion **70**"). If `lesson_title` is ever surfaced to the child/parent as a lesson name in the UI, the trailing raw number reads as an authoring artifact, not a polished title, and is inconsistent with the naming convention used everywhere else in the book.

### `target_count` column is reused loosely in X.51–70 (harmless but untidy)

In `buildScoringConfig()`, `target_count` is only ever read for `count_objects`-type questions; for `multiple_choice`, `matching`, and `speak_repeat` it's simply ignored by the importer. Yet in `X.51`–`X.70`, `target_count` is populated with unrelated strings on every row — `"1"` on multiple_choice rows (duplicating `correct_answer`), and short labels like `"Giraffe 🦒"`, `"Noah ⛵"`, `"PP2 CRE"` on matching rows. This has **no functional effect** today (confirmed by reading the importer), but it's messy authoring that could bite if a future importer version starts reading that column for other types.

## 4. Quality verdict

The first 50 lessons of this book (the numbered core curriculum `1.1.x`–`4.1.x` plus the themed `X.33`–`X.50` set) are solid: theologically sound for a PP2 audience, age-appropriate, free of duplicate multiple-choice options, free of real CSV comma-shift corruption, and structurally generous (6–7 questions per lesson across three distinct mechanics). The problems that do exist there are narrow and fixable — a scattering of "Gods" missing its apostrophe in five lesson titles and one duplicate-right-side-label sorting question. The back fifth of the book, `X.51`–`X.70`, is where this audit's biggest concern lives: those 20 lessons are a different, much thinner template (3 questions instead of 6–7, 2-pair matching instead of 3-pair), carry essentially all of the "Gods"-apostrophe defects and all four bare-emoji matching values found anywhere in the book, and include the one clear misspelling ("Zeebra"), the one nonsensical word choice ("Restively"), and the one wrong-animal emoji (Stegosaurus/crocodile). None of these are catastrophic — nothing is theologically wrong, nothing is unsafe, and the importer silently tolerates every formatting quirk found — but a Kenyan parent or teacher previewing lesson 51 onward would correctly notice both the drop in substance and the cluster of small, polish-level mistakes, and would want the last 20 files brought up to the same bar as the first 50 before shipping.
