# PP2 Math — Files 71–140 (Second Half)

## 1. Coverage
All 70 files at sorted positions 71–140 of `database/csv_imports/pp2_math/` read in full, row by row. No files failed to open. Every row parsed to the expected 19 columns (fgetcsv-verified) — no comma-shift corruption found anywhere in this half.

## 2. Confirmed bugs

### BUG #1 — SYSTEMIC: matching-question column shift (verified against importer source)
`app/Services/QuestionBankCsvImporter.php` lines 370–404 only reads `pair_1_left`…`pair_4_right` for `type === 'matching'` — it never reads `target_count`/`target_word`. But in effectively every short-format "matching" row across this half of the book, the authored CSV writes the first intended pair into `target_count`/`target_word` instead of `pair_1_left`/`pair_1_right`, shifting pairs 2 and 3 left into slots `pair_1`/`pair_2` and leaving `pair_3` empty. Net effect: every matching question in this range silently drops its first pair on import, and several end up with duplicate right-side values, making the matching exercise mechanically unsolvable.

Independently re-verified against raw file bytes in `X.72`, `X.86`, `X.136`, `X.137`, `X.138`, `X.139`, `X.140`, `X.46`, `X.51` — all exhibit the identical shift.

Confirmed affected files (every file in the batch that has a `matching` row): **X.51–X.57, X.58–X.71, X.72–X.85, X.86–X.99, X.135–X.140** (≈49 files / 49 matching questions). Files using the 6-question "long" format (X.36–X.50 where content is correct) have no `matching` row and are unaffected.

Worst sub-cases producing duplicate right-values → mechanically ambiguous/unsolvable matches:
- `X.72_Underwater_Subtraction_Sums_to_20_72.csv` — imported pairs `16→12`, `15→12` (real pair "17-5→12" dropped).
- `X.81_Word_Story_Subtraction_Sums_20_81.csv` — imported `15→10`, `18→10`.
- `X.82_Dinosaur_Number_Bonds_20_82.csv` — imported `13→20`, `12→20`.
- `X.52_Addition_Vertical_Sums_to_20.csv` — imported `16→19`, `17→19`.
- `X.57_Data_Bar_Graph_Mastery.csv` — imported left side is the bare, identical emoji "📊" for two different rights ("📊→8", "📊→3").
- `X.60_PP2_Math_Midway_Master_60.csv` and `X.61_Dinosaur_Island_Math_Showdown_61.csv` — both collapse to duplicate "Mastered"/"10" right-values.
- `X.86_Superhero_3_Number_Addition_86.csv` and `X.91_Superhero_Addition_Power_91.csv` — both map to right-value 15/20 respectively.
- `X.136_Word_Story_Subtraction_Sums_20_136.csv`, `X.137_PP2_Math_Curriculum_Review_137.csv`, `X.90_PP2_Math_Century_Master_90.csv` — all collapse to duplicate right-values ("10", "Mastered", "Mastered").

**Suggested fix:** correct the CSV generation template so matching rows write pair 1 into `pair_1_left`/`pair_1_right` (not `target_count`/`target_word`), shifting the other two pairs right into `pair_2`/`pair_3`. Single fix, applied retroactively to all ~49 affected files. Recommend also checking the first half (files 1–70) for the same pattern.

### BUG #2 — SYSTEMIC: content/filename mismatch, files X.41–X.50
Ten consecutive files contain the wrong lesson content: file `X.N`'s actual content matches the topic promised by file `X.(N+5)`'s filename, not its own. Independently confirmed in `X.41` (filename says "Space Alien 3D Prism Pyramid Search"; content is "Underwater Fish Counting 41 to 60"), `X.46` (filename says "Underwater Fish Counting 41 to 60"; content is "Number Line Mastery 0 to 100", duplicating `X.51`), and `X.51` (correctly matches its own filename).

Full mapping (content found → rightful filename-topic it duplicates):
- `X.41` → X.46's topic (Fish Counting 41-60)
- `X.42` → X.47's topic (Underwater Pearl Subtraction Quest)
- `X.43` → X.48's topic (Safari Animal Count Showdown 61-80)
- `X.44` → X.49's topic (Safari Fruit Market Money Math)
- `X.45` → X.50's topic (Nursery Math Song Singalong)
- `X.46` → X.51's topic (Number Line Mastery 0-100)
- `X.47` → X.52's topic (Addition Vertical Sums to 20)
- `X.48` → X.53's topic (3D Shape Prism Pyramid Detective)
- `X.49` → X.54's topic (Fraction Half Quarter Rule Breaker)
- `X.50` → X.55's topic (Measurement Clock Time Hours)

**Impact:** topics "Space Alien 3D Shapes," "Circus Fraction Half/Quarter," "Circus Clock Time," "Superhero Number Bonds 20," "Superhero Money Shopping," "Underwater Fish Counting 41-60," "Underwater Pearl Subtraction," "Safari Animal Count 61-80," "Safari Fruit Market Money" are completely absent from the curriculum (zero real questions), while X.46–X.55's topic set is duplicated across two files each. **Suggested fix:** regenerate correct content for X.41–X.45; decide whether X.46–X.50's borrowed content should be kept as companions to X.51–X.55's short reviews, or replaced with their own rightful topics.

### Per-file bugs (non-systemic)
- `X.36_Dinosaur_Counting_0_to_100_Challenge.csv` rows 3 & 4 (count_and_tap): `correct_answer` index points to the wrong option vs. `target_count` (target 30 but answer-key selects 29; target 5 but selects 4).
- `X.41` row 3: same answer-key bug (target 45 → selects 44).
- `X.43_Circus_Clock_Time_Hours_Show.csv` rows 3 & 4: same answer-key bug twice (target 65→64; target 61→60).
- `X.90_PP2_Math_Century_Master_90.csv` row 2: all three MC options identical bare 🏆 — unsolvable.
- `X.139_PP2_Math_Grand_Champion_139.csv` row 2: prompt says "SILVER" trophy; all three options identical bare 🏆, no silver/gold distinction — unsolvable.
- `X.140_PP2_Math_Grand_Champion_140.csv` row 2: prompt says "GOLDEN...CROWN"; options are trophy emoji 🏆 not a crown, and all three identical — unsolvable + wrong emoji.
- `X.95_Skip_Counting_by_10s_Challenge_95.csv` row 4 (matching, post-shift): imported pairs `70→90`, `80→100` (jumps of 20), contradicting the lesson's own 10s sequence. Fix: `70→80`, `80→90`.
- `X.58_Skip_Counting_by_5s_and_10s_Champion.csv`: title promises both 5s and 10s; all questions test only 5s.
- `X.66_Space_Fraction_Galaxy_66.csv` row 2: correct answer for "what is 1 half?" is a bare UFO emoji 🛸 — conveys no fraction meaning.
- `X.84_Space_Alien_Clock_Time_84.csv` row 2: correct option is bare clock emoji 🕙 while distractors are "Number 12"/"Number 5" — type mismatch. Also "OClock" missing apostrophe in rows 3–4.
- `X.50_Nursery_Math_Song_Singalong.csv` / `X.55_Measurement_Clock_Time_Hours.csv`: "OClock" missing apostrophe throughout.
- `X.85_Circus_Clown_Even_Odd_Juggle_85.csv` row 2: binary choice ("15 or 16?") but offers an unmentioned third option "18".
- `X.56_Spatial_Compass_Direction_Explorer.csv`, `X.79_Spatial_East_vs_West_79.csv`, `X.99_Spatial_East_vs_West_99.csv`: binary East/West prompts offer an unreferenced third option; `X.99`'s matching row introduces "North→Top" scope creep.
- `X.92_Underwater_Counting_61_to_80_92.csv` row 4: trivial self-matching pairs (`70→70`, `75→75`, `80→80`).
- `X.45_Superhero_Money_Shopping_Spree.csv` (actual content = Nursery duck song) row 4: "4 ducks swimming and 1 duck comes back makes...?" reads like subtraction but answer is addition (4+1=5) — ambiguous wording.
- Bare-emoji correct answers inconsistent with labeled distractors: `X.53`, `X.54`, `X.55`, `X.57`, `X.63`, `X.66`, `X.67`, `X.68`, `X.73`, `X.76`, `X.83`, `X.88`, `X.98`, `X.137`.

## 3. Design/consistency observations
- X.44–X.50's "long" lessons use emoji-digit numerals; X.51–X.140's "short" lessons use plain text numbers — two visual styles.
- Short-format lessons consistently use only 3 questions, 3 MC options, and only 2 of 4 matching pair slots even before the shift bug.
- Kenyan-Shilling matching lessons (`X.59`, `X.64`, `X.74`, `X.89`, `X.94`) post-shift show bare numbers with no "KSh" unit, making some pairs mathematically underivable.
- Unit-labeling inconsistency recurs across several matching sets (`X.87`, `X.97`).
- `X.96_3D_Shapes_Cylinder_and_Cone_96.csv` adds a "Cube" pair not named in its own title.

## 4. Overall quality summary
Underlying math facts and distractor logic are generally sound — no tally-mark glyph bug, no raw comma-shift corruption. But the batch is dominated by two serious, high-blast-radius authoring bugs: (1) the matching column-shift defect silently drops the first pair of nearly every matching question across ~49 files, sometimes leaving unsolvable duplicate-value matches; (2) ten consecutive files (X.41–X.50) contain duplicated content, leaving nine distinct CBC topics completely unauthored. Both are mechanical/structural (fixable with one templated correction each) rather than widespread creative-writing failures, but affect a large fraction of this half's total question count and should be prioritized over the smaller per-file polish items.
