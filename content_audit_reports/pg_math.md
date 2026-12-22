# Content Audit — Playgroup Math (`database/csv_imports/play_group_math`)

Audit date: 2026-12-22
Scope requested: "all 12 files" in `database\csv_imports\play_group_math`.

## 1. Coverage confirmation

The live directory contains **10** active CSV files (not 12). All 10 were opened and every data row was read in full (no sampling):

| File | Rows (excl. header) | Opened OK |
|---|---|---|
| PG-MATH-M01_Match_the_Same.csv | 4 | Yes |
| PG-MATH-M02_Find_the_Different_One.csv | 4 | Yes |
| PG-MATH-M03_Big_and_Small.csv | 4 | Yes |
| PG-MATH-M04_Sort_by_Color.csv | 4 | Yes |
| PG-MATH-M05_Sort_by_Size.csv | 4 | Yes |
| PG-MATH-M06_Counting_1_to_3.csv | 5 | Yes |
| PG-MATH-M07_Counting_4_and_5.csv | 5 | Yes |
| PG-MATH-M08_Which_Number_Is_This.csv | 5 | Yes |
| PG-MATH-M09_More_or_Less.csv | 5 | Yes |
| PG-MATH-M10_Count_and_Match.csv | 5 | Yes |

Total: 45 questions across 10 lessons. Line counts (`wc -l`) matched exactly what was read for every file — nothing was truncated.

**Discrepancy note:** the folder has no M11/M12 file, so there are only 10 active files, not 12. The directory also contains a `_archive_legacy_dummy/` subfolder with 121 older-numbering CSVs (`PG-MATH-1.1.1_...` through `PG-MATH-X.135_...`). Per the project's own convention (recorded in memory: "legacy = dead content, overwrite"), these are superseded dead content and were intentionally excluded from this audit — they were not opened. If "12 files" was intended to include something beyond the M01–M10 set, please confirm which two files; as it stands the live/active curriculum folder has exactly 10.

**CSV integrity check:** None of the 10 files contain any quoted fields (zero `"` characters across all 10 files), so there is no risk of the comma-shift bug class for this book. I additionally parsed all 10 files with a real PHP `fgetcsv()` throwaway script (written to the scratchpad temp dir and deleted after use) and confirmed every non-blank row has exactly 19 columns matching the header. No column-shift found anywhere in this book.

**Asset check (bonus, beyond strict CSV text scope):** cross-checked every `prompt_image`, `pair_*_left/right`, and `prompt_audio` filename referenced in M01–M05 against the media folder (`public/images/questions/`). All 57 referenced images and all 20 referenced audio files exist. No broken asset references.

## 2. Concrete bugs found

**None of the known recurring bug classes (a–e) were found in this book:**
- (a) Tally marks: not applicable — no tally-mark questions exist in this book.
- (b) Bare-emoji option next to fully-labeled siblings: not found — M09 uses emoji-only options throughout consistently (see §3 for a related observation), and no file mixes labeled text options with an unlabeled bare emoji within the same question.
- (c) Comma-shift: none — verified with real `fgetcsv()`, see above.
- (d) Duplicate MC options: none found — checked every `option_1..4` set in all 45 rows; no repeated values within any single question.
- (e) Unsolvable matching (duplicate right-side values): none found — checked every `matching`-type row's `pair_N_right` values for duplicates within the same question. All distinct. (Note: `sorting`-type rows, e.g. M04/M05, legitimately reuse the same bin on the right side for multiple items — that's correct behavior for a sort-into-bins mechanic, not a bug, confirmed against `QuestionBankCsvImporter::createQuestionOptions()`.)
- (f) Index-vs-value correct_answer logic (new check I ran specifically, since M07's `correct_answer` values looked suspicious at first glance): verified against `app/Services/QuestionBankCsvImporter.php` lines 463-488 — for `multiple_choice`/`count_objects` rows, `correct_answer` ("1"-"4") is a **1-based index into `option_N`**, not the literal value. Cross-checked every count_objects row's resolved option value against its `target_count`: all 8 count_objects rows (M06 x3, M07 x3, M10 x2) are internally consistent — the option selected by index always equals the emoji count that will actually render. No bug.

I did not find any factually wrong content, misspellings, or title/content mismatches in this book. Every lesson_title field matches its filename's theme, and every multiple_choice/count_objects correct answer is logically and mathematically correct once the index-based scoring rule above is accounted for.

## 3. Design / consistency observations needing a human decision

1. **M02_Find_the_Different_One, row 3** (`The different one is NOT the…` / correct option "Same"): this is a double-negative construction ("different" ... "NOT" ... "Same") for a 3–5-year-old pre-reader. It's technically correct but harder to parse via audio narration than a direct phrasing like "The different one is the ___?" → "Odd one". Suggest a human reviews whether to simplify this prompt.

2. **M05_Sort_by_Size, row 3** (`Where does the SMALL teddy go?`), `option_2` = "The shelf only" — odd, slightly ungrammatical distractor wording. A plain "The shelf" (or "It stays on the shelf") would read more naturally for a toddler audience and via TTS.

3. **M06_Counting_1_to_3 number-recognition gap**: the lesson's two `multiple_choice` "Tap the number ___!" rows cover ONE and THREE only — TWO is never tested for tap/recognition (it is only shown via the earlier `count_objects` row). By contrast, the sibling lesson M07_Counting_4_and_5 tests tap-recognition for both FOUR and FIVE. Worth a human decision on whether to add a "Tap the number TWO!" row to M06 for parity/coverage.

4. **M06–M10 have no `prompt_image` or `prompt_audio` assets at all** (every cell in both columns is empty), whereas M01–M05 have a full image + audio file for every question. This means the counting/number lessons (M06–M10) rely entirely on the dynamic emoji-count renderer and raw prompt text, with no recorded narration file — they'll fall back to the browser-TTS pipeline described in the project's narration architecture notes. Two related points worth a decision:
   - Several M09 (`More_or_Less`) prompts embed the comparison directly as repeated emoji inside the prompt text itself, e.g. `Which has MORE? 🍎🍎🍎 or 🍎` and all four of its options are bare emoji strings with no word labels (e.g. `🍎🍎🍎`, `🍌🍌🍌🍌🍌`). This is internally consistent (not the "bare emoji next to labeled siblings" bug class), but it means a non-reading 3–5-year-old depends entirely on visually sub-itizing/counting emoji glyphs rendered in a row, with no spoken-word narration file backing the comparison up. Worth confirming this is the intended UX for this lesson rather than an asset-production gap.
   - Confirm whether M06–M10 are simply still pending audio/image production (normal for newer counting lessons) or whether this emoji-only design is permanent and intentional.

5. **Minor terminology drift inside M03, row 4** matching pairs: left-side asset is named `obj_tiny_apple.webp` but its paired right-side label reads `obj_small_fruit.webp` ("tiny" vs "small"). Functionally harmless (matching pairs are scored by `pair_N` key, not by text comparison), but a human may want asset-naming consistency for future maintainability.

## 4. Quality verdict

This is the cleanest book I've seen in this curriculum family: all 10 active PG Math files parse cleanly with zero CSV-structural defects (no comma-shift, no column misalignment, no duplicate options, no unsolvable matching pairs, no stray tally-mark glyphs), every referenced image and audio asset actually exists on disk, and every multiple-choice/count_objects correct answer is mathematically correct once the importer's index-based scoring rule is applied. The only issues found are soft, human-judgment items: one double-negative prompt and one awkwardly-worded distractor that a toddler-facing book would ideally avoid, a minor number-recognition coverage gap in M06, and a real (if likely intentional) asset gap where M06–M10 ship with no recorded narration audio or images at all, leaning entirely on emoji rendering and browser TTS fallback. None of these block the book from shipping, but items 1, 2, 3, and 4 in §3 are worth a quick human sign-off before this book is considered fully polished.
