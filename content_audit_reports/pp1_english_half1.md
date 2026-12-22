# PP1 English — First Half (files 1–60, alphabetical)

## 1. Coverage
All 60 files in scope opened, every row read in full (verified with PHP `fgetcsv()`). No file missing, no header mismatches, no genuine extra-column rows. Files audited: `PP1-ENG-1.1.1` through `1.1.26` (A–Z phonics), `2.1.27`–`2.1.35` (CVC families, sight words, CVC master), `3.1.36`–`3.1.45` (grammar), `4.1.46`–`4.1.50` (stories), `5.1.51`–`5.1.58` (tracing/pre-writing/writing readiness), `X.100`, `X.101`.

## 2. Concrete bugs found

**Corrupted glyph — Letter W ("7" instead of a letter badge)**
- `1.1.23_Letter_W_Phonics_Safari.csv` rows 4–5: `pair_1_right`/`pair_2_right` = "Letter W Word 7"; also "7 Capital W" / "Uppercase 7". Verified via raw byte dump — literal ASCII digit "7", not an emoji, breaking the boxed-letter-badge pattern every other letter uses.
- `1.1.24_Letter_X_Phonics_Safari.csv` rows 4–5 cross-reference the same broken "7" for Letter W.
- Fix: replace "7" with the intended boxed-letter-W glyph.

**Letter Tracing multiple_choice — correct answer shows no letter at all**
- `5.1.52_Letter_Tracing_F_to_J.csv`, `5.1.53_..._K_to_O.csv`, `5.1.54_..._P_to_T.csv`, `5.1.55_..._U_to_Z.csv` — row 1 in each: prompt is "Trace the lines to form uppercase Letter F/K/P/Z!" but `option_1` (correct answer) is just "🔤" (generic keyboard symbol), while wrong options are bare adjacent letters. None of the three options actually display the target letter — unsolvable.
- Compare `5.1.51_..._A_to_E.csv`, which does it correctly: correct answer is "Letter A 🅰️".
- Fix: correct answer should read "Letter F 🅵" / "Letter K 🅺" / "Letter P 🅿" / "Letter Z 🅉".

**Mismatched answer format — Grand Master phonics**
- `X.101_Phonics_Safari_A_to_Z_Grand_Master_101.csv` row 1: "Which letter makes the /a/ sound like Apple?" — correct option is "🍎" (object picture) while distractors are bare letters "B", "C". Asks for a letter but answer is a picture.

**Bare-symbol options/pairs (no descriptive word)**
- `5.1.51` row 1: distractor option_3 = "🔤".
- `5.1.56_Pre_Writing_Curves_and_Loops.csv` row 1: option_2 = "📏" (no text); row 3 (matching): `pair_1_left` = "📏" alone.
- `5.1.57_Pre_Writing_Crosses_and_Shapes.csv` row 1: the correct answer option_1 = "➕" alone, no text.
- `5.1.58_Writing_Readiness_PP1_Master.csv` row 3 (matching): `pair_2_left` = "✏️" alone, no text.

**Duplicate/identical multiple_choice options ("trophy" milestone lessons)**
- `5.1.58` row 1: "Tap the GOLDEN WRITING TROPHY..." — option_1 = option_2 = option_3 = "🏆" (all three identical and bare).
- `X.100_PP1_English_Century_Master_100.csv` row 1: identical defect — all three options "🏆".

**Duplicate matching right-side values (ambiguous matching)**
- `5.1.58` row 3: implicit pair ("Letters A-Z 🔤"→"Mastered") and `pair_1` ("Loops & Curves 〰️"→"Mastered") share the identical right value "Mastered".
- `X.100` row 3: `pair_1_right` and `pair_2_right` both "Mastered" (for "Phonics A-Z" and "CVC Blends").

## 3. Design/consistency observations
- Files 51–60 use only 3 MC options (4th blank) vs. 4 options everywhere in files 1–50.
- 6-letter tracing ranges (e.g. "U to Z") only match 3 of 6 letters (U, V, Z — skipping W, X, Y) due to fixed 3-pair schema.
- CVC word-family MC occasionally uses another valid family word as a "wrong" distractor — likely intentional but worth confirming not confusing for 5-7 year-olds.
- Several decorative "boxed letter" badges don't correspond to the literally-correct Unicode squared-letter character (harmless, purely visual, except the broken W case flagged above).

## 4. Overall quality summary
First half of PP1 English is strong: all 26 Letter Phonics Safari lessons (A–Z) are uniform, correctly cross-reference adjacent letters, and every spelling `target_word` matches its lesson's letter/theme — no title/content mismatch recurs here. CVC word-family, sight-word, grammar, and story lessons are clean. Defects cluster almost entirely in the tail-end "mastery/milestone" and tracing/pre-writing lessons (files 51, 56–58, X.100, X.101), where a recurring content-generation slip replaced the correct-answer text/letter with a bare placeholder symbol — in four tracing lessons this makes the question literally unsolvable. One rendering bug (literal "7") affects Letter W/X. The "master/trophy" template should be fixed once and reused, since it was copy-pasted broken across at least 6 files.
