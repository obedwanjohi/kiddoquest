# PP1 Math Curriculum Audit — First Half (positions 1–70 of 140)

**Scope:** `database/csv_imports/pp1_math`, sorted alphabetically, positions 1–70 (from
`PP1-MATH-1.1.10_Numbers_0_to_20_Grand_Master.csv` through `PP1-MATH-X.124_Measurement_Balance_Scale_124.csv`).

**Method:** Every row of every file was parsed with PHP's real `fgetcsv()` (a disposable script in
a scratchpad temp dir, deleted-equivalent — not committed anywhere in the repo) and read in full,
question by question. No naive shell comma-splitting was used for anything column-count-sensitive.
Cross-checked the actual Laravel importer (`app/Services/QuestionBankCsvImporter.php`) and the
front-end quiz engine (`public/js/kid/quiz-engine.js`) to confirm which apparent anomalies are real
runtime bugs versus harmless formatting noise. No files were edited; no git commands were run.

---

## 1. Coverage confirmation

All 70 files in the assigned range were opened and every data row read completely:

1. PP1-MATH-1.1.10_Numbers_0_to_20_Grand_Master.csv
2. PP1-MATH-1.1.1_Dinosaur_Island_Number_Hunt.csv
3. PP1-MATH-1.1.2_Pirate_Cove_Number_Finder.csv
4. PP1-MATH-1.1.3_Space_Station_Countdown_6_to_10.csv
5. PP1-MATH-1.1.4_Circus_Carnival_Numbers_11_to_15.csv
6. PP1-MATH-1.1.5_Underwater_Reef_Numbers_16_to_20.csv
7. PP1-MATH-1.1.6_Zero_Hero_Empty_Nest_Concept.csv
8. PP1-MATH-1.1.7_Before_After_Number_Line_0_to_20.csv
9. PP1-MATH-1.1.8_More_Less_Equal_Quantity_Showdown.csv
10. PP1-MATH-1.1.9_Skip_Counting_by_2s_Safari.csv
11. PP1-MATH-2.1.11_Addition_Adding_1_More_Safari.csv
12. PP1-MATH-2.1.12_Addition_Adding_2_More_Dino_Eggs.csv
13. PP1-MATH-2.1.13_Addition_Combining_Sets_Sum_to_5.csv
14. PP1-MATH-2.1.14_Addition_Combining_Sets_Sum_to_10.csv
15. PP1-MATH-2.1.15_Addition_Word_Story_Problems_Sum_10.csv
16. PP1-MATH-3.1.16_3D_Shapes_Sphere_Ball_Hunt.csv
17. PP1-MATH-3.1.17_3D_Shapes_Cube_Box_Explorer.csv
18. PP1-MATH-3.1.18_3D_Shapes_Cone_Party_Hat.csv
19. PP1-MATH-3.1.19_3D_Shapes_Cylinder_Can_Safari.csv
20. PP1-MATH-3.1.20_3D_Shapes_Grand_Master.csv
21. PP1-MATH-4.1.21_Patterns_ABC_Pattern_Safari.csv
22. PP1-MATH-4.1.22_Patterns_AABB_Pattern_Dino_Track.csv
23. PP1-MATH-4.1.23_Patterns_Growing_Patterns_1_2_3.csv
24. PP1-MATH-4.1.24_Patterns_Missing_Pattern_Piece.csv
25. PP1-MATH-4.1.25_Patterns_Master_Grand_Master.csv
26. PP1-MATH-5.1.26_Measurement_Long_vs_Short.csv
27. PP1-MATH-5.1.27_Measurement_Tall_vs_Short.csv
28. PP1-MATH-5.1.28_Measurement_Heavy_vs_Light.csv
29. PP1-MATH-5.1.29_Measurement_Full_vs_Empty_Capacity.csv
30. PP1-MATH-5.1.30_Measurement_Day_vs_Night_Routine.csv
31. PP1-MATH-5.1.31_Measurement_Days_of_the_Week_Song.csv
32. PP1-MATH-5.1.32_Measurement_Kenyan_Shilling_Coins_Intro.csv
33. PP1-MATH-5.1.33_Measurement_Buying_Fruit_at_Market.csv
34. PP1-MATH-5.1.34_Measurement_Same_vs_Different_Weight.csv
35. PP1-MATH-5.1.35_Measurement_Grand_Master.csv
36. PP1-MATH-6.1.36_Spatial_In_Front_vs_Behind.csv
37. PP1-MATH-6.1.37_Spatial_Above_vs_Below.csv
38. PP1-MATH-6.1.38_Spatial_Inside_vs_Outside.csv
39. PP1-MATH-6.1.39_Spatial_Left_vs_Right_Hands.csv
40. PP1-MATH-6.1.40_Spatial_Position_Grand_Master.csv
41. PP1-MATH-7.1.41_Data_Sorting_Fruits_by_Color.csv
42. PP1-MATH-7.1.42_Data_Sorting_Shapes_by_Size.csv
43. PP1-MATH-7.1.43_Data_Simple_Pictograph_Count.csv
44. PP1-MATH-7.1.44_Data_More_vs_Fewer_in_Chart.csv
45. PP1-MATH-7.1.45_Data_Handling_Grand_Master.csv
46. PP1-MATH-X.100_PP1_Math_Century_Master_100.csv
47. PP1-MATH-X.101_Superhero_Addition_Power_101.csv
48. PP1-MATH-X.102_Underwater_Counting_16_to_20_102.csv
49. PP1-MATH-X.103_Safari_Pictograph_Showdown_103.csv
50. PP1-MATH-X.104_Kenyan_Shilling_Coins_Shopping_104.csv
51. PP1-MATH-X.105_Skip_Counting_by_2s_Challenge_105.csv
52. PP1-MATH-X.106_3D_Shapes_Cylinder_and_Cone_106.csv
53. PP1-MATH-X.107_Patterns_AABB_Growing_Sequence_107.csv
54. PP1-MATH-X.108_Measurement_Full_vs_Empty_Bottle_108.csv
55. PP1-MATH-X.109_Spatial_In_Front_vs_Behind_109.csv
56. PP1-MATH-X.110_Data_Sort_Shapes_by_Size_110.csv
57. PP1-MATH-X.111_Word_Story_Addition_Sum_10_111.csv
58. PP1-MATH-X.112_Dinosaur_Skip_Counting_Tracks_112.csv
59. PP1-MATH-X.113_Pirate_Treasure_Number_Line_113.csv
60. PP1-MATH-X.114_Space_Alien_3D_Shape_Search_114.csv
61. PP1-MATH-X.115_Circus_Clown_Pattern_Juggle_115.csv
62. PP1-MATH-X.116_Superhero_Shield_Number_Match_116.csv
63. PP1-MATH-X.117_Underwater_Pearl_Addition_117.csv
64. PP1-MATH-X.118_Safari_Animal_Count_Showdown_118.csv
65. PP1-MATH-X.119_Kenyan_Shilling_Market_Math_119.csv
66. PP1-MATH-X.120_Number_Line_Mastery_0_to_20_120.csv
67. PP1-MATH-X.121_Addition_Safari_Sum_to_10_121.csv
68. PP1-MATH-X.122_3D_Shape_Detective_Challenge_122.csv
69. PP1-MATH-X.123_Pattern_Master_Rule_Breaker_123.csv
70. PP1-MATH-X.124_Measurement_Balance_Scale_124.csv

No column-count mismatches were found (every data row, once the harmless trailing comma noted below
is accounted for, maps cleanly onto the 19-column header), so bug class (c) — a real CSV comma-shift —
does **not** occur anywhere in this half.

---

## 2. Concrete bugs found

### 2.1 SYSTEMIC — "sorting"/"matching" questions with duplicate right-side (or left-side) pair
values, making the match a 50/50 guess instead of a reasoned answer (bug class e)

**How this actually breaks at runtime (verified in code, not assumed):** `QuestionBankCsvImporter.php`
aliases CSV `question_type=sorting` straight to `matching` (line ~121-124) and, for both, builds one
`QuestionOption` per `pair_N_left` and `pair_N_right` with `match_key = "pair_{N}"` (lines 370-404) —
the match key is **purely positional** (which numbered pair it came from), never derived from the
displayed text. The front-end (`public/js/kid/quiz-engine.js`, `initMatching()`/`selectMatch()`,
lines 618-742) then shuffles the left tiles and right tiles independently and accepts a match only
when `leftItem.matchKey === rightItem.matchKey`. So whenever two pairs in the same question share an
identical **right-side** label (or identical **left-side** item), the child sees two tiles that read
exactly the same, with no way to tell which specific tile is "theirs" — correct reasoning ("this is a
sphere, so it goes to 'Sphere Shape 🔴'") still has a real chance of landing on the *other* pair's
identical-looking tile and being marked wrong. This is precisely bug class (e) from the brief, and it
is not an isolated incident — it is the dominant defect in this half of the book.

**33 of the 70 files (47%)** have at least one affected `sorting`/`matching` row; several have it in
**two of their three** sort questions. Full list (file, row, left items, right items, which side
duplicates):

| File | Row | Lefts | Rights | Dup side |
|---|---|---|---|---|
| PP1-MATH-1.1.10 | 6 | 5️⃣ Five / 1️⃣5️⃣ Fifteen / 2️⃣0️⃣ Twenty | Single Digit 🔢 / **Double Digit 🔢** / **Double Digit 🔢** | right |
| PP1-MATH-1.1.1 | 6 | Empty Nest / Nest With 5 Eggs / Empty Tree Hole | **Zero Eggs 0️⃣** / Has Eggs 🥚 / **Zero Eggs 0️⃣** | right |
| PP1-MATH-1.1.1 | 7 | Number 1 / Number 5 / Number 2 | **Before 3 ⬅️** / After 3 ➡️ / **Before 3 ⬅️** | right |
| PP1-MATH-1.1.2 | 6 | Number 7 / Number 9 / Number 2 | **Numbers 6-10 🔢** / **Numbers 6-10 🔢** / Low Numbers | right |
| PP1-MATH-1.1.2 | 7 | Gold Coin / Ruby Gem / Doubloon | **Pirate Coins 🪙** / Pirate Gems 💎 / **Pirate Coins 🪙** | right |
| PP1-MATH-1.1.3 | 6 | Number 11 / Number 14 / Number 3 | **Numbers 11-15 🚀** / **Numbers 11-15 🚀** / Not 11-15 ❌ | right |
| PP1-MATH-1.1.4 | 6 | Number 12 / Number 15 / Number 4 | **Numbers 11-15 🎪** / **Numbers 11-15 🎪** / Not 11-15 ❌ | right |
| PP1-MATH-1.1.5 | 6 | Number 16 / Number 20 / Number 5 | **Numbers 16-20 🌊** / **Numbers 16-20 🌊** / Not 16-20 ❌ | right |
| PP1-MATH-1.1.6 | 5 | Empty Nest / Empty Plate / Nest With 3 Eggs | **Zero Items 0️⃣** / **Zero Items 0️⃣** / Full Items 🥚 | right |
| PP1-MATH-1.1.6 | 6 | Zero / Number 3 / Number 5 | Zero Value 0️⃣ / **Positive Value 🔢** / **Positive Value 🔢** | right |
| PP1-MATH-1.1.7 | 5 | Before 10 / After 10 / After 14 | Comes Before ⬅️ / **Comes After ➡️** / **Comes After ➡️** | right |
| PP1-MATH-1.1.9 | 6 | 2 4 6 / 8 10 12 / 1 3 5 | **Skip Count by 2s 🐾** / **Skip Count by 2s 🐾** / Single Step Numbers 🔢 | right |
| PP1-MATH-2.1.13 | 6 | 2+3 / 1+4 / 0+5 | **Sum to 5 ➕** ×3 (all three identical) | right |
| PP1-MATH-2.1.14 | 6 | 5+5 / 6+4 / 7+3 | **Make 10 ➕** ×3 (all three identical) | right |
| PP1-MATH-3.1.16 | 5 | Soccer Ball / Fresh Orange / Cardboard Box | **Sphere Shape 🔴** / **Sphere Shape 🔴** / Cube Shape 🔲 | right |
| PP1-MATH-3.1.16 | 6 | Round Curved Surface / Rolls Smoothly / Flat Square Faces | **Sphere Feature 🔴** / **Sphere Feature 🔴** / Cube Feature 🔲 | right |
| PP1-MATH-3.1.17 | 5 | Gift Box / Playing Die / Basketball | **Cube Shape 🧊** / **Cube Shape 🧊** / Sphere Shape 🔴 | right |
| PP1-MATH-3.1.17 | 6 | 6 Flat Faces / Equal Square Sides / Curved No Corners | **Cube Feature 🧊** / **Cube Feature 🧊** / Sphere Feature 🔴 | right |
| PP1-MATH-3.1.18 | 5 | Party Hat / Ice Cream Cone / Gift Box | **Cone Shape 🍦** / **Cone Shape 🍦** / Cube Shape 🧊 | right |
| PP1-MATH-3.1.18 | 6 | Pointed Top Apex / Flat Circle Base / Square Flat Faces | **Cone Feature 🍦** / **Cone Feature 🍦** / Cube Feature 🧊 | right |
| PP1-MATH-3.1.19 | 5 | Soup Can / Safari Drum / Toy Box | **Cylinder Shape 🪘** / **Cylinder Shape 🪘** / Cube Shape 🧊 | right |
| PP1-MATH-3.1.19 | 6 | 2 Flat Circular Bases / Curved Side Surface / 1 Pointed Tip | **Cylinder Feature 🪘** / **Cylinder Feature 🪘** / Cone Feature 🍦 | right |
| PP1-MATH-4.1.22 | 5 | **🥚🥚 Two Eggs** / 🦕🦕 Two Dinos / **🥚🥚 Two Eggs** | AA Part 🥚 / BB Part 🦕 / AA Repeat 🥚 | **left** |
| PP1-MATH-5.1.26 | 5 | Long Snake / Long Pencil / Short Caterpillar | **Long Length 📏** / **Long Length 📏** / Short Length 📏 | right |
| PP1-MATH-5.1.30 | 5 | Sun Shining / Going to School / Sleeping in Bed | **Daytime ☀️** / **Daytime ☀️** / Nighttime 🌙 | right |
| PP1-MATH-5.1.30 | 6 | Bright Yellow Sun / Blue Sky White Clouds / Glowing Crescent Moon | **Day Sky ☀️** / **Day Sky ☀️** / Night Sky 🌙 | right |
| PP1-MATH-5.1.34 | 5 | Two Identical Apples / Two Identical Blocks / Elephant & Mouse | **Same Weight ⚖️** / **Same Weight ⚖️** / Different Weight 📈 | right |
| PP1-MATH-6.1.36 | 5 | Puppy in Front of Tree / Kitten Behind Curtain / Car in Front of House | **In Front ⏩** / Behind ⏪ / **In Front ⏩** | right |
| PP1-MATH-6.1.36 | 7 | Standing in Front of Door / Hiding Behind Bush / In Front of Box | **Visible Position 👁️** / Hidden Position 🙈 / **Visible Position 👁️** | right |
| PP1-MATH-6.1.37 | 5 | Eagle Flying Sky / Cloud High Up / Hedgehog Under Bush | **Above Position ⏫** / **Above Position ⏫** / Below Position ⏬ | right |
| PP1-MATH-6.1.38 | 5 | Cat Inside Box / Toy Inside Chest / Dog Outside Yard | **Inside Container 📥** / **Inside Container 📥** / Outside Container 📤 | right |
| PP1-MATH-6.1.38 | 7 | Sleeping Inside House / Playing Football Outside / Bathing Inside Tub | **Indoors 🏠** / Outdoors 🌳 / **Indoors 🏠** | right |
| PP1-MATH-6.1.39 | 5 | Left Hand / Right Hand / Left Shoe | **Left Side 👈** / Right Side 👉 / **Left Side 👈** | right |
| PP1-MATH-6.1.39 | 7 | Red Star Stamp / Blue Ring / Green Bracelet | **Left Hand 🤚** / Right Hand ✋ / **Left Hand 🤚** | right |
| PP1-MATH-7.1.41 | 7 | Red Group / Yellow Group / Green Group | **Color Sorting 🎨** ×3 (all three identical) | right |
| PP1-MATH-7.1.42 | 5 | Giant Red Circle / Giant Blue Square / Tiny Dot | **Big Size Group 🐘** / **Big Size Group 🐘** / Small Size Group 🐭 | right |
| PP1-MATH-X.100 | 4 | Numbers 0-20 / Addition 1-10 | **Mastered** / **Mastered** | right |
| PP1-MATH-X.101 | 4 | 5 / 7 | **10** / **10** | right |
| PP1-MATH-X.107 | 4 | ⭐⭐🌙🌙 / 🍎🍎🍌🍌 | **AABB Pattern** / **AABB Pattern** | right |
| PP1-MATH-X.110 | 4 | **🔴** / **🔴** | BOX / Medium Box | **left** |
| PP1-MATH-X.111 | 4 | 6 / 7 | **9** / **9** | right |
| PP1-MATH-X.117 | 4 | 6 / 8 | **10** / **10** | right |
| PP1-MATH-X.119 | 4 | **10** / **10** | 15 / 20 | **left** |
| PP1-MATH-X.121 | 4 | 8 / 7 | **10** / **10** | right |

(The task brief's own list of already-known examples — X.101, X.110, X.111, X.117, X.119, X.121 — all
fall inside this first-half range and are confirmed above with their exact duplicate values; they are
not isolated, they're the tip of this pattern.)

**Suggested fix:** either (a) change every duplicated right/left label so each of the 3 pairs in a
question has a unique display string (e.g. "Sphere Shape 🔴 (Ball)" vs "Sphere Shape 🔴 (Orange)", or
simply make the right side say the specific item name instead of the shared category name), or (b)
change the quiz engine's matching UI to support true many-to-one bucket sorting (drop an item onto a
category bucket, multiple items per bucket allowed) so CSVs can legitimately reuse a category label
across pairs. Option (a) is the minimal fix that doesn't touch code.

### 2.2 Duplicate/identical multiple-choice options in milestone lessons (bug class d)

- **PP1-MATH-X.100_PP1_Math_Century_Master_100.csv, row 2** — `multiple_choice`, prompt "Tap the
  GOLDEN CENTURY TROPHY for reaching Mission 100!", `option_1=🏆, option_2=🏆, option_3=🏆`. All three
  choices are the identical trophy emoji with no text — the "wrong" answers are visually
  indistinguishable from the correct one. **Fix:** differentiate wrong options (e.g. 🥈, 🥉, or a plain
  medal) or add text labels.
- **PP1-MATH-X.124_Measurement_Balance_Scale_124.csv, row 2** — `multiple_choice`, prompt "If 1
  Elephant weighs the same as 10 Monkeys, which is HEAVIER?", `option_1=1, option_2=1 (duplicate),
  option_3=Equal`. Beyond the literal duplicate, none of the options actually answer "which is
  heavier" (the real answers should be "Elephant" / "Monkeys" / "Equal"). As written this question is
  unanswerable/nonsensical to a child. **Fix:** rewrite options as `Elephant / Monkeys / Equal`.

### 2.3 Bare-emoji or mismatched-wording answer options, confusing for a non-reading 4-6 y/o (bug class b/g)

- **PP1-MATH-X.109_Spatial_In_Front_vs_Behind_109.csv, row 2** — prompt: "Where is the bird perched:
  IN FRONT of the nest or INSIDE it?" but the options are `🪺` (a nest emoji — correct answer),
  `BEHIND nest`, `ABOVE nest`. Neither "In Front" nor "Inside" (the two terms the question itself
  poses) appears anywhere as an option, and the "correct" answer is just a picture of a nest, which
  doesn't answer a position question at all. This question cannot be solved by reasoning about the
  prompt. **Fix:** options should read "In Front of Nest", "Inside Nest", "Behind Nest", "Above Nest".
- Same file, row 4 (`matching`) pairs an unrelated **🦁 (lion)** with "Tree" — a Safari-themed leftover
  that has nothing to do with this bird/nest spatial lesson. Looks like copy-paste from a different
  lesson template.
- **PP1-MATH-X.110_Data_Sort_Shapes_by_Size_110.csv, row 2** — prompt "Which box holds all the SMALL
  circles?", options `📦` (bare box emoji, correct), `BOX` (all-caps, functionally a synonym of the
  correct answer, not a real distractor), `Huge Box`. None of the options actually say "Small Box",
  so the "right" answer can't be identified from the text at all. **Fix:** options should be "Small
  Box", "Medium Box", "Huge Box".
- **PP1-MATH-X.108_Measurement_Full_vs_Empty_Bottle_108.csv, row 2** — prompt "Which bottle is
  completely EMPTY?", options `🫗` (a pouring-liquid emoji, used as the correct "empty" answer),
  `🥛`, `Half Bottle`. A pouring-liquid emoji is a poor, ambiguous stand-in for "empty" and is easily
  read as "pouring/full" by a small child. **Fix:** use a clearly-empty-glass emoji or an explicit
  "Empty Bottle" text label.
- **PP1-MATH-X.114_Space_Alien_3D_Shape_Search_114.csv, row 2 and row 5** — all options are bare
  emoji (🛰️ 🪐 🚀) with no text labels at all. Lower severity than the above (the prompt itself names
  "satellite", so the correct pick is inferable), but still inconsistent with sibling lessons that
  pair emoji with words.
- **PP1-MATH-X.123_Pattern_Master_Rule_Breaker_123.csv, row 2** — options mix a bare emoji (`🔴`) with
  two plain words (`Yellow`, `Blue`); minor formatting inconsistency.

### 2.4 Prompt image/audio asset mismatch + reused image (new finding)

- **PP1-MATH-5.1.33_Measurement_Buying_Fruit_at_Market.csv**
  - Row 3 ("An orange costs 10 Shillings...") — `prompt_image=p1_mth_m33_q3_img.webp` but
    `prompt_audio=p1_mth_m33_q2_prompt.mp3`. The image file number (q3) doesn't match either its own
    audio (q2) or its own row position (this is logically question 2 of the lesson).
  - Row 4 ("If an apple costs 5 KES and you give 10 KES...") reuses the exact same
    `p1_mth_m33_q3_img.webp` file as row 3. So rows 3 and 4 display an identical picture, and row 3's
    picture almost certainly doesn't depict the orange it's supposed to illustrate.
  - **Fix:** row 3's `prompt_image` should be `p1_mth_m33_q2_img.webp` (a distinct, correctly
    numbered asset).

### 2.5 Wrong tally-mark representation (bug class a)

- **PP1-MATH-7.1.45_Data_Handling_Grand_Master.csv, row 6** — `sorting` pair_3: left = "📊 Tally Mark",
  right = "Count Record 📊". A generic bar-chart emoji (📊) is used to stand in for "Tally Mark" rather
  than an actual tally-mark glyph (e.g. a bundle of four verticals with a diagonal fifth stroke). Low
  impact here (it's a vocabulary-matching label, not a counting exercise a child has to tally
  themselves), but it is the same category of glyph mislabeling flagged as a recurring defect class in
  sibling books. No other tally-mark content appears anywhere else in this half.

### 2.6 Known pre-identified bug — re-confirmed

- **PP1-MATH-1.1.3_Space_Station_Countdown_6_to_10.csv** — filename says "6 to 10" but every
  question's `lesson_title` field, prompt text, and option ranges actually test **11 to 15**
  (rocket counts 9-15, star count up to 15, number-line sort "Numbers 11-15 🚀"), which is a verbatim
  duplicate of `PP1-MATH-1.1.4_Circus_Carnival_Numbers_11_to_15.csv`'s range. This means the "6 to 10"
  number range is never actually taught anywhere in the Numbers strand, and children get the 11-15
  range twice. Confirmed exactly as previously documented; no change since last audit.

---

## 3. Design / consistency observations (non-blocking, worth knowing)

- **X-series "matching" rows frequently pair a number/word with itself** (e.g. X.102:
  `18→18, 19→19`; X.116: `19→19, 20→20`). These aren't broken (no duplicate-across-pairs ambiguity,
  since the two self-pairs use different numbers), but they're pedagogically empty — matching "18" to
  "18" teaches nothing about the lesson's actual target number, and in several files (X.111, X.113,
  X.116, X.117, X.120, X.121, X.124) the `target_count`/`target_word` fields describing the "real"
  lesson concept are populated but **never used by the importer for `matching` type at all** (confirmed
  in code — only `pair_N_left/right` drive the options), so they're silently wasted authoring effort.
- Distractor-bucket category names are inconsistent across sibling rows in the same lesson (e.g.
  PP1-MATH-7.1.42 row 2 uses "Medium Group/Tiny Group" while row 3 uses "Giant Group/Large Group" for
  what should be the same three-way size taxonomy).
- A trailing comma after the last populated field produces a harmless 20th empty CSV column on most
  data rows across this entire half (verified in every file). This is **not a bug** — the importer
  only reads indices 0-18 by header position (`QuestionBankCsvImporter.php` line ~107) and silently
  ignores anything beyond the header's column count — but it's worth a mention since it was the first
  thing a naive `wc`/`awk`-based column check flags as a false positive.
- Core numbered lessons (1.1.x–7.1.x) are, as expected from sibling-book audits, generally
  well-written for prompt text, math correctness, and age-appropriateness — their only systemic flaw
  is the sorting/matching duplicate-label issue in §2.1, not prompt/content quality.
- Math facts, skip-counting sequences, pattern-completion answers, and all `multiple_choice` /
  `complete_pattern` arithmetic across both the core lessons and the X-series lessons were manually
  re-derived and check out correct (no factual math errors found anywhere in this half).

---

## 4. Quality verdict

Roughly half of this book's "sorting"/"matching" mini-games are structurally broken in a subtle but
real way: because the quiz engine matches on a hidden per-pair key rather than on the text/emoji a
child can actually see, any question where two of the three pairs share the same category label (very
common — "Sphere Shape 🔴" used twice, "Mastered" used twice, "10" used twice as a sum) turns from a
reasoning task into a 50/50 coin flip, which will read to a parent or teacher as the app randomly
marking a correct answer wrong. This single, repeatable authoring mistake (not a one-off typo) affects
33 of the 70 files audited and, in several lessons, 2 of the 3 available sort questions. Beyond that
systemic issue, the half contains a handful of standalone defects worth fixing individually: two
milestone/X-series multiple-choice questions with duplicate or nonsensical options (X.100, X.124),
several X-series questions whose answer choices don't actually use the words the prompt asked about
(X.108, X.109, X.110), one image/audio asset mix-up (5.1.33), one mislabeled tally-mark glyph
(7.1.45), and the already-known 1.1.3/1.1.4 content-duplication gap. Math accuracy, reading level, and
general prompt writing were otherwise solid — this is a fixable, well-scoped set of problems rather
than a broadly low-quality book, but the sorting/matching bug in particular is pervasive enough that
it should be treated as the top priority before this content reaches a child.
