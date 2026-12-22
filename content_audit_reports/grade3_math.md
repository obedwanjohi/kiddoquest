# Grade 3 Math — Full Content Audit

**File audited:** `movie docs plus csvs\grade 3 math csv questions v3.csv`
**Audit date:** 2026-12-22
**Method:** Parsed with PHP `fgetcsv()` (not naive comma-splitting); every one of the 624 data rows was read in full, in order, by a human-style pass through a readable dump plus three targeted automated sweeps (column-count/comma-shift check, duplicate-option/matching-shift/bare-emoji check, and an independent arithmetic re-computation check on all simple numeric-expression prompts).

---

## 1. Coverage confirmation

- Header parsed correctly: 19 columns, matches the documented schema exactly.
- **Total data rows: 624** (625 lines − 1 header), matching the expected count. All 624 rows parsed to exactly 19 fields each — **zero column-count mismatches**, i.e. no CSV comma-shift corruption anywhere in the file.
- Question-type distribution: `multiple_choice` = 468, `fill_in_blank` = 78, `matching` = 78 (78 × 6 + 78 × 1 + 78 × 1 = 624 — confirms a perfectly consistent **8-question-per-mission structure**: 5 multiple_choice → 1 fill_in_blank → 1 matching → 1 closing multiple_choice, repeated across all 78 missions in order, mission 1 "Welcome to Grade 3 Math!" through mission 78 "Graduation: Math Champion Level 3!").
- No parse errors, no truncated rows, no stray trailing/leading whitespace issues observed.
- Every row was read; no sampling was used.

---

## 2. Concrete bugs found

### Critical — unsolvable / factually wrong (4 rows)

1. **Row 51** — Mission 7 "Building 4-Digit Numbers", question 2.
   Prompt: *"Two thousand forty — digits in order?"*
   Options: `6 | 6 | 6 | 6` (all four identical, and unrelated to the prompt — the prompt asks for the digits of 2040, but every option is just "6").
   `correct_answer` = 2.
   **Problem:** The options are nonsense relative to the prompt; nothing a child could reason toward. Looks like a data-generation artifact where the real option set (presumably something like "2,0,4,0") was never written.
   **Fix:** Replace options with the actual digit sequence choices, e.g. "2 0 4 0 | 2 4 0 0 | 2 0 0 4 | 0 2 4 0", with the correct one marked.

2. **Row 52** — Mission 7 "Building 4-Digit Numbers", question 3.
   Prompt: *"Six thousand seven — digits?"*
   Options: `13 | 13 | 13 | 13` (all identical, and again unrelated to the prompt).
   `correct_answer` = 3.
   **Problem:** Same defect pattern as row 51 — same lesson, two rows apart. Not an isolated typo; looks systemic to this mission's content generation.
   **Fix:** Replace with real digit-sequence options for 6007 (e.g. "6 0 0 7 | 6 7 0 0 | 6 0 7 0 | 6 7 7 0").

3. **Row 371** — Mission 47 "Patterns and Sequences", question 2.
   Prompt: *"Five ten twenty — next?"*
   Options: `50 | 80 | 60 | 40`, `correct_answer` = 2 → **"80"**.
   **Problem:** The sequence 5, 10, 20 follows the doubling rule established one question earlier in the same mission (row 370: "Five ten twenty forty — rule?" → "Double each time", i.e. the full canonical sequence is 5, 10, 20, **40**). The next term after 20 is 40 (option 4), not 80. The answer key points to the wrong option — a factually incorrect "correct" answer that contradicts the very rule taught in the preceding question.
   **Fix:** Set `correct_answer` = 4 (value "40"), or rewrite the prompt to ask for the term after 40 if 80 was the intended answer.

4. **Row 373** — Mission 47 "Patterns and Sequences", question 4.
   Prompt: *"Two five four seven six — next two?"*
   Options: `15 | Nine ten | 15 | 17` (note "15" duplicated), `correct_answer` = 4 → **"17"**.
   **Problem:** The established rule for this sequence (2, 5, 4, 7, 6 — confirmed by the immediately preceding row 372) is "add three, subtract one, alternating." Applying it: 6 + 3 = 9, then 9 − 1 = 8. The correct next two terms are **9 and 8**. None of the four options expresses this correctly — not "15", not the marked-correct "17", and not even "Nine ten" (which textually suggests 9 then 10, still wrong on the second term). This question has **no valid correct answer among its choices** and is unsolvable even by a child who has fully understood the lesson.
   **Fix:** Replace options with a set that includes the true answer, e.g. "Nine eight | 15 | 17 | Eight nine", with "Nine eight" marked correct.

### Minor — duplicate filler options (answer still unambiguous, but distractor design is weak)

These do not block solving the question (the correct index still resolves to a value distinguishable from at least one wrong option), but 2–3 of the 4 slots are wasted on exact duplicates, which cheapens the multiple-choice format and in one case (row 102) makes the question nearly impossible to get wrong even by random guessing:

- **Row 102** — Mission 13 "Addition to 10000", q5. Prompt: *"3000 + 4000 + 200?"* Options: `7200 | 7000 | 7200 | 7200`. Correct answer (7200) appears in **three of the four slots**; only one genuine wrong distractor (7000) exists. This is the most serious of the "minor" group since it trivializes the question to roughly 75%-chance-by-guessing.
- **Row 262** — Mission 33 "Length Conversions", q5. Prompt: *"Seven hundred centimeters in meters?"* Options: `7 | 70 | 7000 | 7` (correct "7" duplicated, harmless since it's still clearly identifiable).
- **Row 268** — Mission 34 "Mass: Grams and Kilograms", q3. Prompt: *"Three thousand grams in kilograms?"* Options: `30 | 300 | 3 | 3` (correct "3" duplicated).
- **Row 379** — Mission 48 "Assessment Challenge!", q2. Prompt: *"One kilometer in meters?"* Options: `100 | 1000 | 10000 | 100` (a wrong distractor "100" duplicated; correct "1000" unaffected).
- **Row 595** — Mission 75 "Year Review Grand Quiz II", q2. Same prompt/options as row 379 above — the duplicate carried forward into the year-end review verbatim.

**Fix (all five):** Replace the duplicate slot with a distinct, plausible wrong value (e.g. for row 102, swap one "7200" for "6200" or "7000" variant; for the km/m pair, swap the spare "100" for something like "1000000" or "10").

### Misleading-but-not-broken wording (2 rows)

- **Row 265** — Mission 33 "Length Conversions", q8. Prompt: *"Two and a half kilometers in meters?"* Options: `2050 | 250 | Twenty-five hundred only | 2500`, correct = 4 ("2500").
- **Row 525** — Mission 66 "Review: Measurement", q4. Prompt: *"Two and a half kilograms in grams?"* Options: `250 | Twenty-five hundred grams only | 2050 | 2500`, correct = 4 ("2500").

**Problem:** "Twenty-five hundred" and "2500" are the *same number* written two different ways, yet one is marked correct and the other wrong. The qualifier "only" seems intended to signal some distinction but doesn't clarify what's actually wrong with that option — a sharp child who correctly computes 2500 could reasonably hesitate seeing an option that says the same value in words. This is confusing rather than outright broken (the numeral "2500" is unambiguous and correctly marked), but it's a design smell worth cleaning up, and it appears twice with the identical phrasing pattern.
**Fix:** Replace "Twenty-five hundred only" with a genuinely distinct wrong value (e.g. "2050" is already used elsewhere in the row, so use something like "25,000" or "250").

### Bug classes explicitly checked and NOT found

- **(b) CSV comma-shift:** Absent. Zero column-count mismatches across all 624 rows; no large numbers or money amounts contain unquoted commas that would have shifted fields.
- **(d) Matching-question column shift:** **Absent.** Every one of the 78 `matching` rows has `pair_1_left`/`pair_1_right` correctly populated with the first pair, and `target_count`/`target_word` (columns 12–13) are **empty on all 78 matching rows with zero exceptions** — the systemic shift bug that affected ~49 files in a sibling Math book does not appear here.
- **(e) Matching-question duplicate values:** Absent. Checked all 78 matching rows' left-side and right-side value sets independently; no row has a repeated left value or a repeated right value (generic or bare-emoji repeats both checked for).
- **(a) Bare-emoji correct answer/option:** Absent. This file does not use emoji at all in its answer fields — all options are words/numbers. (It also does not use the `count_and_tap` mechanic at all; `count_emoji_or_image`, `target_count`, and `target_word` are empty on every single one of the 624 rows, confirmed programmatically.)
- **(f) Answer-key index bugs vs. target_count:** Not applicable — the counting mechanic is unused in this file. (A separate answer-key bug was found via manual reasoning at row 371, logged above under "critical.")
- **Apostrophe/typo sweep** (e.g. "OClock", "dont/cant/wont"): none found.
- **Independent arithmetic re-verification:** every multiple_choice prompt matching a simple numeric expression pattern (e.g. "2345 + 1432?", "34 × 6?", "96 ÷ 3 = ?") was re-computed programmatically and cross-checked against its keyed correct option — **all passed**. (This does not cover word-based pattern/sequence prompts, which is exactly where the two critical issues above were found by manual reading instead.)

---

## 3. Design/consistency observations (not bugs)

- **Rock-solid structural template.** Every one of the 78 missions follows the identical 8-question shape (5 MC → fill-in-blank → matching → closing MC), and every mission's `prompt_image`/`prompt_audio` filenames follow a clean `g3m_qN_mM.webp/.mp3` convention that matches the mission order exactly (m1 → m78). This is the cleanest-structured file of the ones audited in this curriculum so far.
- **Strong Kenyan/local grounding.** Money problems consistently use shillings (budgeting, profit/loss, change-making, market and farm scenarios with sacks, mangoes, pens, books). The probability lesson deliberately localizes examples ("Snow in Kenya?" → correctly keyed "Unlikely — near impossible"; "Rain in April in Kenya?" → correctly keyed "Likely," consistent with Kenya's long-rains season). No unfamiliar foreign references were found.
- **Consistent narrative mascot ("Leo")** recurs across missions (planting a flag at 10,000, handing over a graduation trophy), matching the locked storybook-narrator style used elsewhere in this curriculum.
- **Intentional spaced repetition, not accidental duplication.** Several items recur almost verbatim across explicitly-labeled review/assessment missions — e.g. "One kilometer in meters?" appears in missions 33, 48 ("Assessment Challenge!"), 49, and 75 ("Year Review Grand Quiz II"); "Roman nine?" appears in missions 25 and 63; "34 × 6 = ?" appears in missions 21, 25, 64, and 74. Given these all sit inside lessons literally titled "Review," "Celebration," "Assessment Challenge," or "Year Review Grand Quiz," this reads as deliberate cumulative-review design rather than unintentional duplication — flagged here per the audit brief's instruction to check for it, but it is not recommended as something to fix.
- **Grade-level calibration worth a second look (not a defect):** Mission 24 "Long Division Intro" teaches the full formal algorithm ("divide, multiply, subtract, bring down") with that exact vocabulary. Kenyan CBC typically introduces division with remainders at Grade 3 but often defers the formal long-division algorithm with "bring down" terminology to Grade 4/5. This may be intentional stretch/enrichment content, but it's worth a curriculum-alignment sanity check against the official CBC Grade 3 scope.
- Fraction, measurement, geometry, data-handling, and word-problem strands all show logical internal progression (e.g. fractions: review → equivalence → simplifying → comparing → adding → subtracting → fraction-of-quantity → word problems, mirrored later in "Review: Fractions"), and conversions (km/m, kg/g, L/ml) are each taught then re-tested in the measurement review mission with consistent values.

---

## 4. Quality verdict

Grade 3 Math is, on the whole, in very good shape and is the cleanest file audited in this pass against the systemic bug classes that have plagued sibling books: there is no matching-question column-shift, no matching-pair duplication, no CSV comma-shift, and no bare-emoji answer problem anywhere in its 624 rows, and an independent recomputation of every straightforward arithmetic question confirmed the answer keys are correct throughout. It is not, however, perfectly clean: two rows in Mission 7 ("Building 4-Digit Numbers") ship nonsense options with no connection to their prompts, one row in Mission 47 ("Patterns and Sequences") has an answer key pointing to a mathematically wrong option that contradicts the very rule the preceding question just taught, and another row in the same mission has no correct option among its four choices at all — together four genuinely broken questions a Grade 3 child could not solve correctly no matter how well they understood the lesson, clustered oddly in just two missions. A further six rows waste one-to-three of their four option slots on exact duplicates (most notably one question where the correct answer appears in three of four slots, making it nearly ungameable to guess), and two rows use a confusing "same number, different wording" distractor. None of this is pervasive — it affects roughly a dozen of 624 rows (under 2%) — and the remaining ~98% is warm, age-appropriate, Kenyan-contextualized, and well-sequenced across a genuinely coherent year-long arc from counting to 10,000 through the four operations, fractions, measurement, geometry, data and probability, money, word problems, mental-math strategies, and exam readiness. Fixing the four critical rows (51, 52, 371, 373) should be the priority; tidying the six duplicate-option rows and the two confusing-wording rows is a reasonable follow-up polish pass.
