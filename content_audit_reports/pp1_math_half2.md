# PP1 Math Content Audit — Second Half (sorted positions 71–140 of 140)

Scope: `database/csv_imports/pp1_math/`, alphabetically-sorted file list, positions 71–140 (70 files). Every row of every file in this range was parsed with a real PHP `fgetcsv()` script (not naive comma-splitting) and read question-by-question. No files were edited; no git commands were run.

## 1. Coverage confirmation

- Directory listing confirmed via `ls database/csv_imports/pp1_math | sort` → 140 files total.
- Positions 71–140 (0-indexed slice `array_slice($files, 70, 70)`) = **70 files**, confirmed by file count in the parse script output.
- The 70 files in scope, in sorted order, fall into three contiguous blocks (because lexical sort puts `X.1xx` before `X.4x`–`X.9x`):
  - `PP1-MATH-X.125_...` through `PP1-MATH-X.140_...` (16 files)
  - `PP1-MATH-X.46_...` through `PP1-MATH-X.70_...` (25 files)
  - `PP1-MATH-X.71_...` through `PP1-MATH-X.99_...` (29 files)
- All 70 files parsed successfully with the real header (`question_type,lesson_title,prompt,prompt_image,prompt_audio,correct_answer,option_1,option_2,option_3,option_4,count_emoji_or_image,target_count,target_word,pair_1_left,pair_1_right,pair_2_left,pair_2_right,pair_3_left,pair_3_right`), 19 columns. Every data row in every file was read in full (not sampled).
- **Importer semantics verified against source** (`app/Services/QuestionBankCsvImporter.php`): for `question_type=matching` (and the alias `sorting`), only `pair_1_left/right` through `pair_4_left/right` are used to build the drag-match pairs (lines 370–404). The `target_count` and `target_word` columns are **ignored entirely** for matching/sorting rows — they are dead/vestigial data in every matching row in this half. This matters for correctly judging "how many real pairs" a matching question has (usually only 2, occasionally 3).
- Note on scratchpad collision: a concurrent sibling audit subagent sharing this session's scratchpad directory overwrote my first working files (`dump.php`/`dump_output.txt`) mid-task with unrelated PG-English content. I detected this via format mismatches, discarded the corrupted output, and redid all parsing under uniquely-prefixed filenames (`pp1math_h2_*`). The findings below are from the clean, verified re-run.

## 2. Concrete bugs found

### A. Duplicate matching right-side values → unsolvable/ambiguous matching (bug class e)

This is the dominant defect in this half. In every case below, `question_type=matching` (or `sorting`, which the importer treats identically), and the **real, used** pairs (`pair_1`/`pair_2`/`pair_3`) have two or three identical right-side strings, so the drag-match exercise cannot be solved by meaning — any left tile "matches" any right tile with the same text.

| File | Row | Prompt | Left items | Right items (duplicate marked) |
|---|---|---|---|---|
| `PP1-MATH-X.46_Dinosaur_Counting_0_to_20_Challenge.csv` | 5 | "Sort dino numbers 15 to 20!" | 1️⃣5️⃣ Fifteen / 1️⃣8️⃣ Eighteen / 2️⃣0️⃣ Twenty | **Dino Number 🦖** / **Dino Number 🦖** / **Dino Number 🦖** — all three identical, 3-way dup |
| `PP1-MATH-X.47_Dinosaur_Egg_Addition_Safari.csv` | 4 | "Sort dino egg sums!" | 5 Eggs+5 Eggs / 7 Eggs+2 Eggs / 6 Eggs+4 Eggs | **Equals 10 🥚** / Equals 9 🥚 / **Equals 10 🥚** |
| `PP1-MATH-X.47_Dinosaur_Egg_Addition_Safari.csv` | 5 | "Sort addition expressions!" | 5️⃣+5️⃣ / 7️⃣+2️⃣ / 6️⃣+4️⃣ | **Make 10 ➕** / Make 9 ➕ / **Make 10 ➕** |
| `PP1-MATH-X.49_Pirate_Coin_Addition_Quest.csv` | 4 | "Sort pirate coin addition quests!" | Redbeard 5+4 / Barnaby 6+3 / Crew 2+8 | **Total 9 Coins 🪙** / **Total 9 Coins 🪙** / Total 10 Doubloons 🪙 |
| `PP1-MATH-X.49_Pirate_Coin_Addition_Quest.csv` | 5 | "Sort pirate addition expressions!" | 5️⃣+4️⃣ / 6️⃣+3️⃣ / 2️⃣+8️⃣ | **Sum is 9 🪙** / **Sum is 9 🪙** / Sum is 10 🪙 |
| `PP1-MATH-X.55_Superhero_Math_Power_Sum_10.csv` | 3 | "Match power equations!" | 8 / 9 | **10** / **10** |
| `PP1-MATH-X.57_Underwater_Pearl_Addition.csv` | 3 | "Match pearl addition!" | 5 / 7 | **10** / **10** |
| `PP1-MATH-X.62_Addition_Safari_Sum_to_10.csv` | 3 | "Match addition safari!" | 7 / 6 | **10** / **10** |
| `PP1-MATH-X.71_Dinosaur_Island_Math_Showdown_71.csv` | 3 | "Match dino equations!" | 6 / 7 | **10** / **10** |
| `PP1-MATH-X.75_Space_Station_Addition_Launch_75.csv` | 3 | "Match rocket addition!" | 5 / 6 | **7** / **7** |
| `PP1-MATH-X.76_Space_Pattern_Galaxy_76.csv` | 3 | "Match galaxy patterns!" | ⭐🌙⭐🌙 / ⭐🚀⭐🚀 | **AB Pattern** / **AB Pattern** |
| `PP1-MATH-X.84_Safari_Addition_Story_84.csv` | 3 | "Match bird addition!" | 5 / 7 | **9** / **9** |
| `PP1-MATH-X.92_Data_Sort_Fruits_by_Color_92.csv` | 3 | "Match fruit buckets!" | Apple 🍎 / Grape 🍇 | **BUCKET** / **BUCKET** (see also item C below — this also destroys the lesson's stated purpose) |
| `PP1-MATH-X.95_Word_Story_Addition_Sum_10_95.csv` | 3 | "Match addition stories!" | 4 / 6 | **8** / **8** |
| `PP1-MATH-X.97_Pirate_Treasure_Addition_Sum_10_97.csv` | 3 | "Match treasure addition!" | 6 / 7 | **9** / **9** |
| `PP1-MATH-X.129_Word_Story_Addition_Showdown_129.csv` | 3 | "Match dino story math!" | 5 / 7 | **10** / **10** |
| `PP1-MATH-X.131_Pirate_Cove_Addition_Quest_131.csv` | 3 | "Match pirate addition!" | 8 / 9 | **10** / **10** |
| `PP1-MATH-X.134_Superhero_Power_Addition_134.csv` | 3 | "Match hero addition!" | 7 / 6 | **10** / **10** |
| `PP1-MATH-X.140_PP1_Math_Grand_Champion_140.csv` | 3 | "Match PP1 Math graduation!" | Numbers 0-20 / Addition 1-10 | **Mastered** / **Mastered** |
| `PP1-MATH-X.70_PP1_Math_Midway_Master_70.csv` | 3 | "Match math milestones!" | Addition Sum 10 / 3D Shapes | **Mastered** / **Mastered** |

**Root cause pattern:** almost all the 2-pair duplicates come from "sum to 10" addition lessons where the CSV author picked two *different* addend pairs that both happen to sum to the same milestone total (e.g. 8+2=10 and 9+1-style neighbors both routed to "10"), without checking that the right-side label ends up unique. The milestone/"Mastered" files (X.70, X.140) duplicate because every skill in the row list is marked "Mastered" with no differentiating detail.

**Suggested fix (same pattern for all rows above):** make right-side text unique per pair, e.g. append the actual left value or an index: "Equals 10 🥚 (6+4)" vs "Equals 10 🥚 (5+5)", or change one of the two milestone labels to something distinct ("Mastered ✅" vs "100% Complete 🏅"), or simply change one addend set so the sums differ.

### B. Trivial/degenerate "self-matching" pairs (no number-word association — weak content, same family as class e)

These matching rows pair a bare number to the identical bare number (left == right), so the "match" tests nothing beyond recognizing that a token equals itself. This mirrors the "trivial self-matching questions" issue already fixed in PG English per the project's commit history (see `19541bb Replace PG English's 128 trivial self-matching questions...`) — the same anti-pattern has resurfaced in PP1 Math.

| File | Row | Prompt | Pairs |
|---|---|---|---|
| `PP1-MATH-X.54_Superhero_Shield_Number_Match.csv` | 3 | "Match hero shields!" | 16→16, 18→18 (both self-matches) |
| `PP1-MATH-X.56_Underwater_Fish_Counting_16_to_20.csv` | 3 | "Match sea counts!" | 19→19, 20→20 (both self-matches) |
| `PP1-MATH-X.59_Safari_Fruit_Market_Math.csv` | 3 | "Match market math!" | pair_2: 5→5 (self-match); pair_1 10→20 is fine |
| `PP1-MATH-X.96_Dinosaur_Egg_Count_0_to_20_96.csv` | 3 | "Match dino egg counts!" | 16→16, 17→17 (both self-matches) |

**Suggested fix:** pair each number to its number-word (e.g. 19→"Nineteen", 20→"Twenty") as is correctly done in sibling files like `PP1-MATH-X.86_Number_Recognition_0_to_20_Hunt_86.csv` (19→Nineteen, 20→Twenty) — that file does it right and should be the template.

### C. Duplicate / bare multiple-choice options (bug class d, and an expansion of it)

| File | Row | Prompt | Options | Problem |
|---|---|---|---|---|
| `PP1-MATH-X.130_Dinosaur_Island_Math_Master_130.csv` | 1 | "Tap the GOLDEN DINO TROPHY..." | 🏆 / 🏆 / 🏆 | All three options are the identical bare trophy emoji — milestone-lesson pattern per known bug class d |
| `PP1-MATH-X.140_PP1_Math_Grand_Champion_140.csv` | 1 | "Tap the GOLDEN GRAND CHAMPION CROWN..." | 🏆 / 🏆 / 🏆 | Same — all 3 identical |
| `PP1-MATH-X.70_PP1_Math_Midway_Master_70.csv` | 1 | "Tap the GOLDEN MIDWAY TROPHY..." | 🏆 / 🏆 / 🏆 | Same — all 3 identical |
| `PP1-MATH-X.92_Data_Sort_Fruits_by_Color_92.csv` | 1 | "Which bucket holds YELLOW fruits?" | 🪣 / BUCKET / BUCKET | option_2 and option_3 are the literal identical string "BUCKET" — **and this is not a milestone lesson**, showing the duplicate-option bug is not confined to "Grand Master/Champion" lessons as previously assumed; it also appears in ordinary themed content. |

X.92 is a compounding failure: the lesson is explicitly about **sorting fruit by color** into labeled buckets, but every option/pair in the file is the generic word "BUCKET" with no color attached anywhere (see row 3 in section A above too). The file never actually says "Yellow Bucket" vs "Red Bucket" vs "Purple Bucket" in any answer — only in the speak_repeat row's sentence. A teacher reviewing this would say the lesson doesn't teach color-sorting at all as authored.

**Suggested fix:** for the trophy milestone lessons, make option_1 the real trophy and options 2–3 plausible wrong objects (as correctly done in `PG-ENG`-style milestone lessons elsewhere, e.g. "Gold Ring", "Red Cape" — compare `PP1-MATH` sibling `Storybook_Master`-style lessons in other subjects that already do this right). For X.92, give each option/pair an actual color label: "Yellow Bucket" / "Red Bucket" / "Purple Bucket".

### D. Bare-emoji correct answer/option with no descriptive word (bug class b)

All-emoji option sets (no words at all among any option) for shape-ID questions:

- `PP1-MATH-X.51_Space_Alien_3D_Shape_Search.csv` row 1 — options 🪐 / 🛰️ / 🚀 (no words — "Which 3D space planet is shaped like a SPHERE?")
- `PP1-MATH-X.73_Pirate_Cove_3D_Shape_Hunt_73.csv` row 1 — options 📦 / 🪙 / 🥳
- `PP1-MATH-X.81_Underwater_3D_Shape_Reef_81.csv` row 1 — options 🥫 / 🦪 / 📦
- `PP1-MATH-X.99_Circus_Clown_3D_Shape_Juggle_99.csv` row 1 — options ⚽ / 📦 / 🍿
- `PP1-MATH-X.133_Circus_Carnival_3D_Shape_Search_133.csv` row 1 — options 🥳 / 📦 / ⚽

Mixed bare-emoji-correct-answer + worded-distractor options (the correct answer is an unlabeled emoji while the wrong answers are full text, making the right choice look visually "weaker"/less informative than the wrong ones, and impossible for text-to-speech to read meaningfully):

- `PP1-MATH-X.125_Spatial_Compass_Directions_125.csv` row 1 — correct=☀️ vs worded "DOWN BELOW ⬇️"/"INSIDE". Worse: option_2 for the sibling direction has both the word AND an arrow (⬇️), but the "sun = high above" option has neither the word "HIGH ABOVE" nor an up-arrow — it's just a sun. Inconsistent with the parallel file `PP1-MATH-X.66_Spatial_Compass_Direction_Explorer.csv`, which correctly writes both options as "UP in the sky ⬆️" / "DOWN on ground ⬇️".
- `PP1-MATH-X.126_Data_Pictograph_Mastery_126.csv` row 1 — correct=🍌 vs worded "Row A (6 Apples)" / "Row C (4 Oranges)" (the correct option doesn't even state "Row B" or a count, unlike its distractors).
- `PP1-MATH-X.135_Underwater_Reef_Measurement_135.csv` row 1 — correct=🐋 vs 🐟 vs "Equal" (two of three options are bare emoji; only "Equal" has a word).
- `PP1-MATH-X.136_Safari_Animal_Data_Chart_136.csv` row 1 — correct=🦁 vs "Zebras (4 Votes)" / "Giraffes (5 Votes)".
- `PP1-MATH-X.138_PP1_Math_Curriculum_Review_138.csv` row 1 — correct=➕ vs "Sleeping" / "Nothing".
- `PP1-MATH-X.58_Safari_Animal_Count_Showdown.csv` row 1 — correct=8 (bare number, fine) but distractor "Equal" is the only worded one; the other two options (8, 5) are bare numbers which is normal for math, not actually a bug — **false lead, excluded**.
- `PP1-MATH-X.60_Nursery_Math_Song_Singalong.csv` row 1 — correct=🦆 vs "Five Ducks" / "Zero Ducks". Because the correct answer carries no number, it is unverifiable from the CSV alone whether the lesson intends "5 ducks came back" (the real ending of the song) or something else — see also item F below for a second, worse problem in this same file.
- `PP1-MATH-X.65_Measurement_Balance_Scale_Quest.csv` row 1 — correct=🐘 vs "Lighter Side" / "Equal".
- `PP1-MATH-X.69_Money_Kenyan_Shilling_Shopper.csv` row 1 — correct=10 (bare number, normal) vs "Equal" — **excluded, not a bug**.
- `PP1-MATH-X.77_Circus_Carnival_Measurement_77.csv` row 1 — correct=🎪 vs "Tent B (Shorter)" / "Equal". Also see item F for the matching row's "Clown" non-sequitur in this same file.
- `PP1-MATH-X.79_Superhero_Spatial_Position_79.csv` row 1 — correct=🏢 (plain building emoji) representing "IN FRONT of the building", vs worded "BEHIND"/"INSIDE". A building emoji does not visually convey "in front" at all — a bigger problem than just "bare emoji", see item F.
- `PP1-MATH-X.82_Underwater_Capacity_Challenge_82.csv` row 1 — correct=🪣 vs "BUCKET" / "CUP". Confusing: the wrong answer is literally the word "BUCKET" while the right answer is a bucket emoji — a child reasoning by meaning rather than by image-matching could easily pick the wrong, textually-labeled "BUCKET".
- `PP1-MATH-X.90_Measurement_Heavy_vs_Light_Scale_90.csv` row 1 — correct=🪶 vs "Heavier Item" / "Equal".
- `PP1-MATH-X.91_Spatial_Left_vs_Right_Hands_91.csv` row 1 — correct=🖐️ vs ✋ vs "Foot 🦶" — see item F, this is a serious case, not just a labeling nitpick.

**Suggested fix:** give every option a short descriptive word alongside its emoji, matching the style already used correctly elsewhere in the same file set (e.g. `Cone 🍦`, `Cube 📦`, `Sphere ⚽` in `PP1-MATH-X.63_3D_Shape_Detective_Challenge.csv` and `PP1-MATH-X.88_3D_Shapes_Cube_and_Sphere_88.csv`, which both do this correctly and should be the template for X.51/X.73/X.81/X.99/X.133).

### E. CSV formatting anomaly — trailing comma (checked against bug class c, confirmed harmless)

`fgetcsv()` parsing found 10 rows across 5 files with 20 parsed columns instead of the header's 19:

- `PP1-MATH-X.46_Dinosaur_Counting_0_to_20_Challenge.csv` rows 1–3
- `PP1-MATH-X.47_Dinosaur_Egg_Addition_Safari.csv` rows 1–3
- `PP1-MATH-X.48_Pirate_Treasure_Number_Line.csv` rows 1–3
- `PP1-MATH-X.49_Pirate_Coin_Addition_Quest.csv` rows 1–3
- `PP1-MATH-X.50_Space_Rocket_Countdown_20_to_0.csv` row 3

In every case this is one extra **trailing empty field** after `option_4` (an extra stray comma at end-of-line), not a shift of real content — all affected rows are `multiple_choice` rows that end with `option_4` followed by 10 empty commas instead of 9. I verified against `QuestionBankCsvImporter.php` (lines 106–109): the importer builds its row data by iterating over the **header's** indices (`foreach ($header as $index => $key)`), so any column beyond the header's 19 is silently ignored and never read. **No functional impact and no data is shifted** — this is purely a cosmetic/hygiene issue in the raw CSV, unlike the "comma-shift" bug class this check was designed to catch (confirmed here that content-shift does NOT occur in this half). Still worth a cleanup pass to remove the stray trailing commas for CSV hygiene.

### F. Confusing / factually-mismatched content for a 4–6 year old (bug class f)

- **`PP1-MATH-X.91_Spatial_Left_vs_Right_Hands_91.csv` row 1** — prompt: "Wave your LEFT hand! Which hand is on the left?" Options: `🖐️` (correct) vs `✋` (wrong) vs `Foot 🦶` (wrong). **🖐️ and ✋ are both generic "raised hand" emoji with no built-in left/right orientation** — Unicode does not encode handedness in these glyphs, and they render near-identically. A PP1 child (or an adult) cannot determine which one is "the left hand" from the emoji/text alone; this is arguably worse than a plain "bare emoji" labeling issue because the two options are visually indistinguishable in the dimension the question is actually testing. This needs real images showing an actual left hand vs. right hand, with text labels "Left Hand" / "Right Hand", not emoji standing in for laterality.
- **`PP1-MATH-X.79_Superhero_Spatial_Position_79.csv` row 1** — prompt: "Where is Superhero standing: IN FRONT of the building or BEHIND it?" The "correct" option is simply `🏢` (a building), which doesn't depict or label "in front" at all — it's just a building. The option should read "IN FRONT 🏢" or similar, paralleling how option_2 "BEHIND" is written.
- **`PP1-MATH-X.60_Nursery_Math_Song_Singalong.csv` row 3 (matching)** — lesson is about the "Five Little Ducks" song, but pair_2 maps `5 → Jumping Bed`. "Jumping on the bed" belongs to a *different* nursery rhyme ("Five Little Monkeys Jumping on the Bed"), not "Five Little Ducks." This is a cross-rhyme content mix-up a parent would immediately notice and find confusing.
- **`PP1-MATH-X.77_Circus_Carnival_Measurement_77.csv` row 3 (matching)** — lesson compares Tent A (10m) vs Tent B (5m) height. pair_2_left is `Clown 🎪` mapped to `Medium` — a clown's height was never established anywhere in the lesson; introducing "Clown" as a third height-comparison item with no basis is a non-sequitur that breaks the lesson's internal logic. Also note pair_1_left is the bare `🎪` (tent, no label) while pair_2_left has both a word and an emoji — inconsistent formatting within the same question.
- **`PP1-MATH-X.50_Space_Rocket_Countdown_20_to_0.csv` row 3** — prompt text has a duplicated-word typo: "What final digit means **BLAST OFF BLAST OFF** at launch pad?" (should read "BLAST OFF" once).
- **`PP1-MATH-X.94_Money_Buying_Apple_at_Market_94.csv` row 3 (matching)** — pair_2_left is labeled "Water 🥛", but 🥛 is the "glass of milk" emoji, not water. Minor emoji/word mismatch; use 💧 or 🥤 or relabel to "Milk".
- **`PP1-MATH-X.92_Data_Sort_Fruits_by_Color_92.csv`** (already covered in C/A above) — bears repeating here as the most severe content-logic failure in this half: a lesson titled and voiced around color-sorting never actually presents any color-labeled answer; every option and matching pair says generically "BUCKET."

## 3. Design / consistency observations

- **Matching questions in this half almost always have only 2 real pairs.** The CSV schema includes `target_count`/`target_word` columns that look like they encode a third "anchor" pair, but the importer (confirmed from source) never reads those two columns for `matching`/`sorting` rows — they are always dropped. Every matching question in scope populates them anyway, which is harmless but is wasted/misleading authored content: a reviewer skimming the CSV would reasonably believe there are 3 pairs in play when gameplay only ever shows 2. Recommend either (a) renaming/repurposing those columns to feed a real `pair_3`, giving every matching question a meaningful 3rd pair (and incidentally diluting the frequent 2-pair duplicate-right-value problem in section A), or (b) removing them from matching rows entirely to stop misleading content reviewers.
- **Two authoring eras are visible in this slice.** Files X.46–X.50 use a richer 6-question format (3 `multiple_choice` + 3 `sorting`, each sorting row with real 3-pair matches) and were the cleanest of the whole batch content-wise (only the harmless trailing-comma issue, plus the one 3-way duplicate in X.46 row 5 and two duplicates in X.47). Files X.51–X.99 and X.125–X.140 use a terser 3-question format (1 `multiple_choice`/`complete_pattern` + 1 `speak_repeat` + 1 `matching` with 2 pairs) and carry almost all of the bare-emoji and duplicate-right-value defects. The X.125–140 block is the densest: 11 of its 16 files (69%) have at least one flagged issue, confirming the audit's prior expectation that "X-series" reskins, and especially the highest-numbered batch, are the primary defect source. "Core" numbered content was out of scope for this slice (none fell in positions 71–140), consistent with prior sibling-book findings that core lessons are reliably clean.
- **Milestone/trophy lessons (X.70, X.130, X.140) reliably trip the known "duplicate option" bug** (3 identical 🏆 among 3 options) exactly as flagged in the task's known-bug list — confirmed present, not newly discovered, but worth re-confirming since this audit's scope (71–140) includes these three specific milestone files.
- **Sum-to-10/word-problem-addition lessons are the single biggest source of the duplicate-matching-right-value bug.** Of the ~19 duplicate-right-value instances found, the large majority come from "pick 2 addend pairs, both happen to equal the same target number" lessons (e.g., "Match pirate addition!", "Match hero addition!"). This looks like a templated-generation issue: whoever (or whatever process) authored these picked arbitrary near-target addend pairs without checking the resulting label collided.
- No tally-mark questions (`bug class a`) appear anywhere in this slice — not applicable to this audit scope.
- No wrong-arithmetic was found: every addition/subtraction/countdown/skip-counting prompt I checked against its marked correct option computed correctly (verified both by eye and with a small arithmetic-extraction script against patterns like "`A + B`").
- No `correct_answer` index pointed outside the available option range anywhere in this slice.

## 4. Quality verdict

This second half of PP1 Math is **passable in math correctness but weak in matching-exercise craftsmanship and option design**, with defects heavily concentrated — as expected — in the "X-series" reskinned lessons rather than core content (none of which fell in this slice). Every arithmetic fact checked was correct, and no CSV comma-shift (the most dangerous bug class, which can silently corrupt an entire row's fields) was found anywhere in these 70 files — the only column-count anomalies were harmless trailing commas that the importer already ignores. However, roughly a quarter of the files in scope (about 19 of 70) have at least one real, child-facing defect: most commonly a matching exercise whose two pairs land on the exact same right-side answer (making the drag-and-match guessable rather than meaningful), several milestone lessons with three identical trophy emoji as "choices," a few lessons where the only worded answer is a wrong one while the correct answer is an unlabeled emoji, and one lesson (X.92, color-sorting fruit) that fails at its own stated purpose because none of its answers ever mention a color. The standout error is X.91's left-hand/right-hand question, which asks a 4-6 year old to distinguish laterality using two emoji that cannot encode laterality at all — that one should be prioritized for a fix. None of these are catastrophic (nothing crashes, no content is actively false), but a careful parent or teacher previewing these lessons would notice the matching exercises often don't require real matching skill, and would flag X.91 and X.92 specifically as broken relative to their own stated learning goals.
