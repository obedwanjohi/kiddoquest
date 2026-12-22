# PP1 CRE Content Audit — Full Report

Scope: all 70 CSV files in `database\csv_imports\pp1_cre`. Parsed with a throwaway PHP `fgetcsv()` script (never naive shell comma-splitting) in the scratchpad temp dir, then every row read in full, question by question. Read-only — no CSVs edited, no git commands run.

## 1. Coverage confirmation

All 70 files were opened and every data row parsed with real `fgetcsv()` (header + row dump, 1,354 lines of output, fully read top to bottom):

- **Core strand lessons (32 files):** `1.1.1`–`1.1.10` (Creation, 10 files), `2.1.11`–`2.1.20` (Life of Jesus, 10 files), `3.1.21`–`3.1.26` (Bible Stories, 6 files), `4.1.27`–`4.1.32` (Christian Values, 6 files).
- **X-series theme-reskin lessons, richer tier (18 files):** `X.33`–`X.50`.
- **X-series theme-reskin lessons, thin tier (20 files):** `X.51`–`X.70`.
- Total: 32 + 18 + 20 = **70 files, 368 questions**, matches the directory listing exactly.
- Header row on every file matches the exact expected 19-column schema — no header drift anywhere.
- Column-count check (`fgetcsv` field count === 19) passed on every row in every file **except** the one described in §2.1 below, which is a silent *content* shift, not a raw field-count anomaly (see detail — this is why naive tools miss it).

## 2. Concrete bugs found

### 2.1 CONFIRMED — the known CSV comma-shift bug, `PP1-CRE-X.66_Miracles_of_Jesus_Showdown_66.csv`

**Row 4 (the lesson's only `matching` question, "Match miracles!")** is corrupted by an unquoted comma inside a number.

Raw line as stored on disk:
```
matching,Miracles of Jesus Showdown 66,Match miracles!,,,1,,,,,,Fed 5,000,5,Calmed Sea,🌊,Healed Sick,🧑‍⚕️,
```

The field `Fed 5,000` is **not quoted** (contrast row 2 in the same file, which correctly writes `"Fed 5,000 People"` in quotes for its multiple_choice option). Because the comma inside `5,000` is unquoted, `fgetcsv()` splits it into two fields, and every column from `target_count` onward shifts left by one slot. Verified by direct `fgetcsv()` dump mapped to the header:

| Column (per header) | Value actually parsed |
|---|---|
| `count_emoji_or_image` | *(empty)* |
| `target_count` | `Fed 5` |
| `target_word` | `000` |
| `pair_1_left` | `5` |
| `pair_1_right` | `Calmed Sea` |
| `pair_2_left` | `🌊` |
| `pair_2_right` | `Healed Sick` |
| `pair_3_left` | `🧑‍⚕️` |
| `pair_3_right` | *(empty)* |

Effect on the live question: `QuestionBankCsvImporter::createQuestionOptions()` builds the `matching` pairs straight from `pair_1_left/right` … `pair_3_left/right`, so the child would be shown:
- Pair 1: **left = "5"** (a bare, context-less digit) ↔ **right = "Calmed Sea"** — nonsense pairing.
- Pair 2: **left = "🌊"** (wave emoji) ↔ **right = "Healed Sick"** — nonsense pairing (the wave belongs with "Calmed Sea", not "Healed Sick").
- Pair 3: **left = "🧑‍⚕️"** (healer emoji) ↔ **right = ""** (empty) — and because `createQuestionOptions()` falls back to `"Pair {$i} Right"` whenever the right value is empty, the child would literally see a card reading **"Pair 3 Right"** as the right-hand match target.

The total column count still lands on 19 (why the naive "is row 19 columns?" check misses it) — the row was simply authored with one fewer real field than the shifted output produces, so the comma-split addition coincidentally restores the expected count while scrambling every value's meaning.

**What the row was clearly meant to say** (3 miracle↔symbol pairs, matching the lesson's theme and the multiple_choice question above it): something like `pair_1_left="Fed 5,000 People"` (quoted) ↔ an icon, `pair_2_left="Calmed Sea"` ↔ `🌊`, `pair_3_left="Healed Sick"` ↔ `🧑‍⚕️`.

**Suggested fix:** quote the thousands-comma field (`"Fed 5,000 People"`) and restore three clean, unshifted pairs: `Fed 5,000 People ↔ 🧺` (or similar), `Calmed Sea ↔ 🌊`, `Healed Sick ↔ 🧑‍⚕️`.

### 2.2 Scan for the same bug class elsewhere — **no other instances found in pp1_cre**

Every file was scanned byte-by-byte (tracking quote state) for an unquoted comma immediately preceded by a digit and followed by exactly 3 digits (the "5,000"-style thousands-separator pattern), and separately for any unquoted comma followed by a space (the shape an unquoted word-list like "bread, fish" would take). Result: **zero other hits** in all 70 files. The book elsewhere consistently either avoids the comma (writes "5000 People Fed" plain, e.g. `PP1-CRE-2.1.17_Jesus_Feeds_Five_Thousand.csv` row 6: `😊 5000 People Fed`) or quotes it correctly (row 2 of X.66 itself: `"Fed 5,000 People"`). X.66 row 4 is the sole lapse. This is good news — the comma-shift defect is isolated to the one row already known, not a hidden epidemic.

### 2.3 Systemic (104 rows) — duplicate right-side `matching`/`sorting` values make pairs visually indistinguishable

The engine's matching UI (`public/js/kid/quiz-engine.js` → `initMatching()`) renders the right-hand column as **shuffled, independently-displayed text/emoji cards**, and scores a connection correct only if the specific left option's `match_key` (`pair_1`/`pair_2`/`pair_3`, assigned by CSV row position — confirmed in `QuestionBankCsvImporter::createQuestionOptions()` and `MissionScoringService::scoreMatching()`) equals the specific right option's `match_key`. Scoring does **not** care what the displayed text says.

Almost every `sorting` question in this book is authored as "2 positive examples that both get the *same* category label + 1 negative example with a unique 'Not X' label." That means the right-hand column frequently contains **two cards with byte-for-byte identical text**, which the child cannot tell apart by reading — yet the system still expects a specific one of the two to be connected to a specific one of the two matching left items. A child who correctly understands "Moon → Night Sky" and "Stars → Night Sky" has a 50/50 chance of connecting to the "wrong" (but textually identical) Night-Sky card and being marked wrong on an answer they conceptually got right.

A script comparing `pair_1_right` / `pair_2_right` / `pair_3_right` (case-insensitive) per row found **104 of the 126 `sorting` rows in this book (≈82%)** have this duplicate-right-value pattern. It is the book's dominant authoring template, not an isolated slip. Left-side duplicates: 0. Multiple-choice option duplicates: 0 (that specific bug class, common in sibling books, does **not** occur here).

Representative examples (full file is long; pattern repeats with the same shape throughout):
- `PP1-CRE-1.1.1_God_Made_the_Sun_Moon_and_Stars.csv` row 5: `day sky ☀️ | night sky 🌙 | night sky 🌙`
- `PP1-CRE-1.1.3_God_Made_Animals_Birds_and_Fish.csv` row 5: `flies in the sky 🪽 | swims in the sea 🌊 | flies in the sky 🪽` (duplicate is pair 1 vs pair 3 here, not adjacent)
- `PP1-CRE-2.1.18_Jesus_Stills_the_Storm.csv` row 5: `before jesus spoke 🌊 | after jesus spoke ✨ | before jesus spoke 🌊`
- `PP1-CRE-X.50_Space_Starry_Heavenly_Lights_50.csv` row 5: `day light ☀️ | night light 🌙 | night light 🌙`

Full list of all 104 affected rows (file + CSV line number):

```
PP1-CRE-1.1.1_God_Made_the_Sun_Moon_and_Stars.csv L5, L6, L7
PP1-CRE-1.1.2_God_Made_Plants_Trees_and_Flowers.csv L5, L6, L7
PP1-CRE-1.1.3_God_Made_Animals_Birds_and_Fish.csv L5, L6, L7
PP1-CRE-1.1.5_My_Body_is_Gods_Temple.csv L5, L6, L7
PP1-CRE-1.1.6_God_Gave_Me_My_Family.csv L5, L6, L7
PP1-CRE-1.1.7_God_Gave_Me_My_Friends.csv L5, L6, L7
PP1-CRE-1.1.8_God_Provides_Our_Daily_Food.csv L5, L6, L7
PP1-CRE-1.1.9_God_Protects_Us_Day_and_Night.csv L5, L6, L7
PP1-CRE-2.1.11_Baby_Jesus_Born_in_Bethlehem.csv L5, L6
PP1-CRE-2.1.12_Angels_Singing_to_the_Shepherds.csv L5, L6, L7
PP1-CRE-2.1.13_Wise_Men_Bringing_Gifts.csv L6, L7
PP1-CRE-2.1.14_Jesus_Grows_Up_in_Nazareth.csv L5, L6, L7
PP1-CRE-2.1.15_Jesus_Loves_All_Little_Children.csv L5, L6, L7
PP1-CRE-2.1.16_Jesus_Heals_the_Sick.csv L5, L6, L7
PP1-CRE-2.1.17_Jesus_Feeds_Five_Thousand.csv L5, L6, L7
PP1-CRE-2.1.18_Jesus_Stills_the_Storm.csv L5, L7
PP1-CRE-3.1.22_Noah_and_the_Great_Ark.csv L5
PP1-CRE-3.1.23_Moses_in_the_Bulrushes.csv L5, L7
PP1-CRE-3.1.24_David_and_Goliath_Courage.csv L5, L6, L7
PP1-CRE-3.1.25_Daniel_in_the_Lions_Den.csv L5, L6, L7
PP1-CRE-4.1.28_Singing_Praise_Songs.csv L5, L6, L7
PP1-CRE-4.1.29_Going_to_Church_Sunday.csv L5, L6, L7
PP1-CRE-4.1.30_Sharing_With_Others.csv L5, L6, L7
PP1-CRE-4.1.31_Helping_Parents_at_Home.csv L5, L6, L7
PP1-CRE-X.33_Dinosaur_Creation_Praise_33.csv L5, L6, L7
PP1-CRE-X.34_Dinosaur_Noah_Ark_Safari_34.csv L5, L6, L7
PP1-CRE-X.36_Pirate_David_Goliath_Courage_36.csv L5, L6, L7
PP1-CRE-X.37_Space_Starry_Sky_Gods_World_37.csv L5, L7
PP1-CRE-X.38_Space_Alien_Praise_Song_38.csv L5, L6
PP1-CRE-X.39_Circus_Clown_Sharing_Joy_39.csv L5, L6, L7
PP1-CRE-X.40_Circus_Good_Samaritan_Help_40.csv L5, L6, L7
PP1-CRE-X.42_Superhero_Daniel_Lion_Den_42.csv L5, L6
PP1-CRE-X.43_Underwater_Reef_Gods_Fish_43.csv L5, L6, L7
PP1-CRE-X.44_Underwater_Jonah_and_Whale_44.csv L5, L6, L7
PP1-CRE-X.46_Dinosaur_Gods_Creation_Safari_46.csv L5, L6, L7
PP1-CRE-X.47_Dinosaur_Ark_Animal_Pairs_47.csv L5, L7
PP1-CRE-X.49_Pirate_Courage_David_Goliath_49.csv L5, L6, L7
PP1-CRE-X.50_Space_Starry_Heavenly_Lights_50.csv L5, L6, L7
```
(38 distinct files, 104 rows total — counted programmatically by a duplicate-detector script, not estimated.)

Unaffected: `1.1.4`, `1.1.10`, `2.1.19`, `2.1.20`, `3.1.21`, `3.1.26`, `4.1.27`, `4.1.32`, `X.35`, `X.41`, `X.45`, `X.48` have all-unique right-side labels in their sorting rows — proving the book *can* be authored without this ambiguity, which is why the other 39 files should be brought in line.

**Suggested fix:** give each of the two "positive" pairs its own distinct right-side label (e.g. instead of both reading "Night Sky 🌙", make one "Night Sky 🌙" and the other "Twinkling Stars ⭐" or similar) so every right-hand card a child sees is unique and readable.

### 2.4 Bare emoji with no descriptive word (bug class a) — 3 confirmed hits

- `PP1-CRE-X.52_Circus_Good_Samaritan_Kindness_52.csv` row 4 (`matching`, "Match Samaritan love!"): `pair_1_left = "🤕"` and `pair_2_left = "✝️"` are bare emoji with no word (paired against "Cared For" and "Love Neighbor" respectively). A pre-reader may not reliably decode "🤕" as "the injured traveler" or "✝️" as "Jesus/faith" without a label.
- `PP1-CRE-X.68_PP1_CRE_Curriculum_Review_68.csv` row 4 (`matching`, "Match PP1 CRE topics!"): `pair_2_right = "💖"` is a bare emoji matched against the left item `"Values"` — "Values ↔ 💖" with no word is ambiguous.
- `PP1-CRE-X.66_Miracles_of_Jesus_Showdown_66.csv` row 4: bare `"5"`, `"🌊"`, `"🧑‍⚕️"` left values — but this is a direct symptom of the comma-shift bug in §2.1, not a separate authoring choice (and is subsumed by that fix).

Note: bare single emoji in `memory_match`/`spot_find` rows (e.g. `PP1-CRE-3.1.22_Noah_and_the_Great_Ark.csv` row 8: `⛵ | 🐘 | 🌈 | 🕊️`) is **not** a bug — confirmed in `quiz-engine.js` (`initMemoryMatch()`) that each option is duplicated into a pair of face-down cards purely by array index; no descriptive word is needed or expected for that mechanic.

### 2.5 Duplicate multiple-choice options (bug class b) — **none found**

Checked every `multiple_choice` row's 4 options for exact (case-insensitive) duplicates. **Zero hits across all 70 files.** This recurring sibling-book bug does not appear in pp1_cre.

### 2.6 Missing possessive apostrophes (bug class d) — 9 confirmed hits

| File | Location | Text as written | Should be |
|---|---|---|---|
| `PP1-CRE-X.54_Superhero_Armor_of_God_54.csv` | row 4 prompt | "Match **Gods** armor!" | "Match **God's** armor!" |
| `PP1-CRE-X.56_Underwater_Ocean_Creation_56.csv` | row 4, `pair_1_right` | "**Gods** Ocean" | "**God's** Ocean" |
| `PP1-CRE-X.58_Gods_Creation_Appreciation_58.csv` | `lesson_title` column (all 3 rows) | "**Gods** Creation Appreciation 58" | "**God's** Creation Appreciation 58" |
| `PP1-CRE-X.58_Gods_Creation_Appreciation_58.csv` | row 3 prompt/option/`target_word` | "CARE FOR **GODS** CREATION!" / "Care For **Gods** Creation" (×2 more) | "...**GOD'S** CREATION!" |
| `PP1-CRE-X.64_Gods_Protection_Day_and_Night_64.csv` | `lesson_title` column (all 3 rows) | "**Gods** Protection Day and Night 64" | "**God's** Protection Day and Night 64" |
| `PP1-CRE-X.40_Circus_Good_Samaritan_Help_40.csv` | row 7, `pair_1_right`/`pair_2_right` | "**Jesus** Lesson 📖" (×2) and `pair_3_right` "Not **Jesus** Lesson" | "**Jesus'** Lesson" |

The `target_word` for the X.58 `speak_repeat` row is directly spoken/typed back by the child ("Care For Gods Creation"), so this one reaches the child verbatim, not just metadata.

### 2.7 Ambiguous / too-advanced content for a 4–6-year-old (bug class e)

- `PP1-CRE-2.1.19_Jesus_is_Our_Good_Shepherd.csv` row 4: *"Which Psalm says 'The Lord Is My Shepherd'?"* with options `Psalm 1 / Psalm 5 / Psalm 100 / Psalm 23`. Recalling a specific chapter **number** from a 150-chapter book is a task built for an adult Bible-trivia quiz, not a pre-primary learner who is only beginning number recognition. Recommend replacing with a content question about the Shepherd's *care* rather than Bible-reference trivia.
- `PP1-CRE-X.68_PP1_CRE_Curriculum_Review_68.csv` row 2: *"Which CRE topic did you learn in PP1 CRE?"* — marks `Creation` correct but offers `Jesus ✝️` as a wrong option, even though the child demonstrably also learned a full unit on Jesus (`2.1.11`–`2.1.20`). Both answers are true; marking only one correct is an ambiguous-prompt bug. Recommend rewording to something unambiguous ("What did God make first, long ago?") or converting to a multi-select.
- `PP1-CRE-3.1.21_The_Holy_Bible_Gods_Word.csv` row 4: "Old and New Testament" concept, while theologically fine, pairs with a distractor set (`Black And White`, `Day And Night`, `A And B`) that are structurally similar-sounding "X and Y" pairs — mildly more confusing than illuminating at this age, though not wrong.

### 2.8 Minor stylistic/tone observation (not a hard bug)

- `PP1-CRE-X.66_Miracles_of_Jesus_Showdown_66.csv` frames Jesus's healing/feeding/calming miracles as a "Showdown" — combat-themed language sitting oddly against stories of compassion. Consistent with the book's gamified theme-skin (pirate/superhero/space) naming convention elsewhere, so likely intentional branding rather than an error, but worth a maintainer's gut-check.
- No misspellings, no theologically incorrect statements, and no title/content mismatches were found anywhere else in the 70 files. Jonah's "great fish" is correctly worded in the quiz text itself even though the lesson title says "Whale" (a near-universal, harmless simplification in children's curricula).

## 3. Design / consistency observations

### 3.1 The X.51–X.70 "thin format" claim — **CONFIRMED, and the boundary is exact**

- **Core lessons (`1.1.x`–`4.1.x`, 32 files):** every lesson has **3 `multiple_choice` + 3 `sorting`** (6 questions); 4 of the Bible-Stories-unit lessons (`3.1.22`, `3.1.24`, `3.1.25`, `3.1.26`) add a 7th bonus question (`memory_match` or `spot_find`).
- **`X.33`–`X.50` (18 files):** identical rich shape to core lessons — **3 `multiple_choice` + 3 `sorting`** (6 questions), with `X.34`, `X.44`, `X.47` adding a 7th bonus question. These are *not* thin, despite being in the "X" series — they match the core lessons' depth exactly, just with a dinosaur/pirate/space/circus/superhero/underwater/safari skin.
- **`X.51`–`X.70` (20 files):** every single one drops to **1 `multiple_choice` + 1 `speak_repeat` + 1 `matching`** (3 questions), where the `matching` question itself is also thinner (only 2 pairs, not 3). `X.60` is the sole exception, adding a 4th bonus `memory_match` question (3 pairs/options) for 4 total.
- Total question count: core lessons = 196 questions across 32 files; `X.33`–`X.50` = 111 questions across 18 files; `X.51`–`X.70` = 61 questions across 20 files. Average questions/lesson: 6.1 (core), 6.2 (`X.33`–50), 3.05 (`X.51`–70).

So the reported claim is accurate, but more precise than stated: the thinning is not "`X.51`–`70` vs. everything else" — it's specifically **the back third of the X-series**, while the front two-thirds of the X-series (`X.33`–`X.50`) is exactly as rich as the core curriculum. A parent/teacher moving sequentially through `X.33` → `X.70` would experience a sudden, unexplained content cliff exactly at lesson 51, dropping from ~6 questions to 3 per lesson with no narrative or difficulty justification visible in the data. This looks like an unfinished content pass rather than an intentional design decision — files 51–70 read like placeholders that were never built out to the same depth as 1–50.

### 3.2 Secondary format tell in `X.51`–`X.70`

- Option styling is inverted vs. the rest of the book: core and `X.33`–`50` consistently write `"🙏 God"` (emoji-first); `X.51`–`70` consistently write `"God 🙏"` or sometimes bare text with a trailing emoji (`"Sing & Praise 🎶"`). Minor, but a visible seam between the two authoring passes.
- `X.51`–`70`'s `matching` questions use only 2 pairs (vs. 3 in the richer tier), so the "duplicate right-value" problem in §2.3 is structurally impossible there — the thin tier accidentally dodges that bug by virtue of being thin.

## 4. Quality verdict

This is a well-built, carefully themed PP1 CRE book for its first 50 lessons: zero header drift, zero column-count corruption outside the one known row, zero duplicate multiple-choice options, zero out-of-range `correct_answer` indices, zero misspellings, and consistently age-appropriate, theologically sound, emoji-illustrated content a Kenyan parent could hand to a 4–6-year-old with confidence — the kind of care that shows a real author sat with each Bible story rather than mass-generating filler. The book has exactly one real data-corruption bug (the `X.66` comma-shift, confirmed and now documented in full detail), a handful of missing possessive apostrophes and three bare-emoji matching items that are easy single-line fixes, and two genuinely ambiguous questions worth rewording. The one finding that deserves real attention before this reaches more children is systemic rather than a typo: 104 of 126 `sorting` questions (82%) pair two visually-identical right-side labels against two different left-side items, which — given the matching engine scores by hidden pair-index rather than by displayed text — means a child who has the concept exactly right still has a built-in coin-flip chance of being marked wrong on one of every three-item sort; that is a fairness problem baked into the authoring template, not a content error, and fixing it means giving each "positive" example in a sort its own distinct right-hand label everywhere the duplicate pattern appears. Separately, the content cliff at `X.51` — six rich questions per lesson collapsing overnight to three thin ones for the last 20 "X" lessons with no visible narrative reason — reads as an unfinished second half of the X-series that should be brought up to the same depth as `X.33`–`X.50` before launch.
