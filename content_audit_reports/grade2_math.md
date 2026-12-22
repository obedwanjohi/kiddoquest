# Grade 2 Math — Full Content Audit

**File audited:** `movie docs plus csvs/grade 2 math csv questions v3.csv`
**Method:** Parsed with a throwaway PHP `fgetcsv()` script (not naive comma-splitting) in the session scratchpad, cross-checked programmatically, then every row read in full, mission by mission, start to finish.

## 1. Coverage confirmation

- File has 625 lines → 1 header + **624 data rows**, all parsed cleanly.
- Every row had exactly 19 columns (matches the header) — **zero column-count/parse errors**.
- 624 rows = 78 lessons/missions × 8 rows each (6 `multiple_choice` + 1 `fill_in_blank` + 1 `matching`), matching the stated "~78 missions" scope. All 78 mission blocks were read in full (no sampling), and all 78 `matching`-type rows were individually checked.
- `prompt_image` filenames (`g2m_qN_mM.webp`) were verified programmatically to always match their row's actual position (q1–q8) within their mission — no file/position drift.
- Convention discovered (not stated in the header): `correct_answer` is an **index into option_1‑4** ("1"–"4"), not literal text. 29/468 multiple_choice rows coincidentally have `correct_answer` equal to an option's literal text as well as its index (e.g. index "1" pointing at an option whose text is also "1"); all 29 were manually checked and the index resolution is correct in every case — not a bug.

## 2. Concrete bugs found

### BUG 1 (Critical, factual) — "Full turn" degrees question is simply wrong
- **Row:** Line 471, Mission 59 *"Position and Direction"*, `fill_in_blank`
- **Content:** prompt `"A full turn is ___ degrees"`, options `[90, 63, 81, 100]`, marked-correct option = **63**.
- **Problem:** A full turn is 360°. None of the four options is correct, and the one marked correct (63) is mathematically meaningless — it doesn't even relate to 90/180/270/360. This reads like a broken number-generator artifact (random filler numbers substituted where 360 should be).
- **Secondary concern:** introducing numeric "degrees" at all is arguably beyond CBC Grade 2 scope — Grade 2 normally treats turns qualitatively (quarter/half/full turn), with degree measurement coming later. Even setting that aside, the question must be fixed or removed.
- **Suggested fix:** Replace with a Grade-2-appropriate turn question (e.g. "A full turn brings you back to face ___ you started" → "the same way", or keep it qualitative), or if degrees are kept, correct answer must be 360.

### BUG 2 (Systemic/critical) — Correct-answer position is 100% predictable, and nothing in the app shuffles it
- Every one of the 78 lessons' six `multiple_choice` rows has the **exact same** correct-answer index sequence: `1, 2, 3, 4, 1, 4` (verified programmatically across all 468 rows — one single repeating pattern, zero variation).
- Every one of the 78 `fill_in_blank` rows has its correct answer in **option_2**, with zero exceptions (78/78).
- I had a fresh sub-agent trace the import → DB → render pipeline (`app/Services/QuestionBankCsvImporter.php`, `app/Models/QuizQuestion.php`, `resources/views/kids/mission/engine.blade.php`, `types/multiple_choice.blade.php`, `types/fill_blank.blade.php`, `public/js/kid/quiz-engine.js`). Confirmed: options are written with `sort_order` = CSV column order, retrieved with `orderBy('sort_order')`, and rendered via `x-for` with no shuffle anywhere in that path (the `Quiz.php` `shuffle_options` flag exists in the schema but is never actually read/applied — it's vestigial). `shuffleArray()` in the JS engine is used only for memory_match/drag_sort/spelling, never for `multiple_choice`/`fill_blank` options.
- **Net effect:** a child (or an impatient parent) can score 100% on every multiple-choice question in the whole Grade 2 Math curriculum by always picking "1st, 2nd, 3rd, 4th, 1st, 4th" per lesson without reading a single question, and 100% on every fill-in-the-blank by always picking the 2nd option. This defeats the purpose of assessment entirely and is worse than any single wrong answer.
- **Suggested fix:** Either (a) randomize option order at import time (shuffle option_1‑4 + correct_answer together per row) or (b) implement actual shuffling at render time using the already-present-but-unused `shuffle_options` mechanism, and regenerate the CSV's answer-position pattern so it isn't static. This is a pipeline-level fix, not a per-row content fix.

### BUG 3 (Factual/cultural) — 20 shillings mislabeled as a banknote
- **Rows:** Line 374, Mission 47 *"Money: Notes and Coins"*: prompt `"Twenty fifty one hundred — these are?"` → correct option "Note values".
- **Row:** Line 376, same mission, `matching`: pair `(Notes <-> twenty fifty hundred)`.
- **Problem:** In current Kenyan currency (since the 1998/2018 coin series), the KSh 20 denomination is a **coin** (bimetallic, elephant design), not a note. Kenyan banknotes are 50, 100, 200, 500, 1000. This is a factual/cultural-accuracy error for a Kenyan CBC app specifically teaching money recognition — exactly the kind of local-context detail this app should get right.
- **Suggested fix:** Change "twenty" to "fifty" (or drop it) in both the MC option and the matching pair so only genuine note values (50/100/200/500/1000) are grouped as "Notes", and/or add a coin-value matching entry with 20 included there instead.

### Observation flagged, verified NOT a bug — duplicate-looking matching right-side values
Five matching rows have two pairs whose right-side values represent the **same number**, disambiguated only by an appended word ("also"/"too"):
- Line 160, Mission 20 *Subtraction with Regrouping*: `(52-27 → twenty-five)` / `(63-38 → also twenty-five)` / `(71-44 → twenty-seven)` — 52−27=25 and 63−38=25 are both correct math; the generator bolted on "also" to keep the two strings unique.
- Line 448, Mission 56 *Perimeter*: `(Square sides 5 → perimeter twenty)` / `(Rectangle 6+6+4+4 → perimeter twenty too)` — both legitimately 20.
- Line 536, Mission 67 *Mental Math: Making Tens*: `(8+5 → make ten to get 13)` / `(9+4 → make ten for 13 too)` — both legitimately 13.
- (Two more candidates — Mission 27 "twelve cookies"/"twelve eggs" and Mission 35 "three boxes"/"three groups" — share a leading number but differ by object noun, so they're unambiguous by context; not flagged as real issues.)

This is **not** the PP2-style matching column-shift bug (see §3 below) — all pairs are correctly positioned in `pair_1/2/3`, nothing is empty, and every right-side string is text-unique so the exercise is mechanically solvable. But it's a mild design smell: a sharp-eyed kid could learn to match by spotting "which one says 'also'/'too'" rather than by computing the value, and the two near-identical-looking tiles are more visually confusing for a 7–8-year-old than they need to be. Low priority; worth a copy-edit pass if the CSV is ever touched again, not worth a special fix cycle on its own.

### Minor clarity/grammar issue
- **Row:** Line 195, Mission 25 *Estimation*: prompt `"Is an estimate exact?"`, correct option text is **`"No — it is about"`** — the phrase is cut off mid-sentence (should read something like "No — it is about right" or "No — it is approximate").
- Low severity (meaning is still roughly inferable from context), but worth a copy-edit fix.

## 3. Classes explicitly checked and confirmed ABSENT

- **(a) Bare-emoji options:** This entire CSV uses plain text/words for every option (no emoji at all were found in any option/answer field — the one false hit from an automated regex scan was the Unicode minus sign "−" in subtraction prompts, not an emoji). **Absent.**
- **(c) Duplicate/identical MC options within a question:** Programmatically checked all 468 multiple_choice rows for repeated option text — **zero duplicates found anywhere**, including the Term-1/Term-2/Year-Review/Graduation milestone missions (26, 52, 72–78). **Absent.**
- **(d) Matching column-shift bug (the ~49-file PP2 Math class of bug):** Checked every single one of the 78 `matching` rows for: empty `pair_1/2/3_left/right`, stray values leaking into `target_count`/`target_word` (both columns are correctly empty on every matching row, confirmed with no exceptions), and duplicate exact-string right-side values across a single question's three pairs. **Zero instances of any of these. The severe PP2-style shift bug is CONFIRMED ABSENT from this file.** (See the "also/too" observation above for the one adjacent, much milder quirk.)
- **(e) Answer-key index bugs:** Verified all 75 directly-parseable arithmetic MC prompts (`X op Y = ?`) resolve correctly via the index convention — 0 mismatches. Spot-manually re-verified dozens more narrative/word-problem rows throughout the full read-through (money, time, shapes, division, fractions) — all correct. The one real miss is Bug 1 above (degrees), which is a wrong-option-content issue, not an index-pointer issue (the index correctly points at the (wrong) option).
- **(f) Content/topic mismatch, duplicated missions:** Read all 78 missions in sequence — every mission's 8 questions match its own stated title/topic, and no consecutive run of missions duplicates another mission's content. **Absent.**
- **(i) CSV comma-shift:** All money-amount and large-number fields (e.g. "1000", "75 shillings") came through fgetcsv() as single, correctly-bounded fields with no column drift anywhere. **Absent.**
- **"OClock" apostrophe bug:** Grepped all 5 occurrences of "o'clock" in the file — all correctly apostrophized. **Absent.**

## 4. Design/consistency observations

- Strong internal consistency: every mission follows the identical 6 MC + 1 FIB + 1 MATCH template, image filenames line up perfectly with row position, and difficulty progresses sensibly term-by-term (counting → place value → addition/subtraction → multiplication/division → fractions → time/money → measurement/shapes/data → mixed review/graduation).
- Good Kenyan/CBC localization in most places: Kenyan Shillings used throughout the money unit, Kenya's flag referenced in the thirds-fractions lesson (Line 311, correctly stating 3 main bands), local objects (maize bags, jerricans, mangoes, matatus/buses) used for context in word problems — aside from the one coin/note slip (Bug 3), cultural grounding is solid.
- The systemic answer-position predictability (Bug 2) is by far the most consequential finding in this audit — more damaging than any single wrong-content row, because it silently undermines every multiple-choice and fill-in-blank question in all 78 missions at once. It should be treated as the top-priority fix.

## 5. Quality verdict

Grade 2 Math is, content-wise, the cleanest of the sets audited so far: zero bare-emoji defects, zero duplicate-option defects, zero topic/content-duplication defects, and — most importantly — the severe matching-column-shift bug that affected ~49 PP2 Math files is confirmed absent here; every one of the 78 matching questions is correctly structured and mechanically solvable. The actual math across all 624 rows is overwhelmingly correct and age-appropriate for a Kenyan Grade 2 CBC classroom, with only one genuinely wrong arithmetic fact found (the "full turn = 63 degrees" item) and one local-currency slip (20/- called a note instead of a coin). However, this file has a different, more structural problem that the earlier audits didn't flag: the correct answer's position is perfectly predictable — always slots 1-2-3-4-1-4 across every lesson's six MC questions, and always slot 2 for every fill-in-blank — and nothing in the import or render pipeline randomizes it, so a child can top-score this entire year of math without engaging with a single question. Recommend treating Bug 2 as a release blocker (or near-blocker) ahead of Bug 1 and Bug 3, which are straightforward single-row content fixes.
