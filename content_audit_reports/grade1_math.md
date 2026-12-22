# Grade 1 Math — Full Content Audit

**File audited:** `movie docs plus csvs/grade 1 math csv questions v3.csv`
**Method:** Parsed with a throwaway PHP `fgetcsv()` script (not naive comma-splitting) in the scratchpad temp dir; every data row was dumped in full (all 19 columns) and read start to finish, question by question, plus automated cross-checks for the known defect classes. Scratchpad script deleted after use.

## 1. Coverage confirmation

- Header row + 624 data rows confirmed (625 total lines, matches expectation).
- 19 columns present on every row — no column-count mismatches, no `fgetcsv()` parse errors.
- Question type breakdown: 468 `multiple_choice`, 78 `fill_in_blank`, 78 `matching` (624 total; 78 missions × 8 questions each — matches "~78 missions" description).
- `prompt_image` / `prompt_audio` present on all 624 rows and all match the expected `g1m_qN_mNN.webp` / `.mp3` naming convention — no comma-shift corruption found anywhere in the file (verified both by regex-filename check and by the fact every row parsed to exactly 19 fields).
- `count_emoji_or_image`, `target_count`, `target_word` are **100% empty** across all 624 rows — this question mechanic is simply unused in this file (not a bug; counting-with-images is handled elsewhere in the curriculum, not in this CSV).
- `correct_answer` is an **index (1–4) into `option_1..4`**, not the literal answer text — confirmed by cross-referencing dozens of rows. Automated validation confirmed every `correct_answer` is in range 1–4 and never points to an empty option, for all 546 multiple_choice/fill_in_blank rows.
- Automated check for duplicate `matching` right-side or left-side values (defect class d): **zero** instances found — every matching question in this file is mechanically solvable.
- No bare/undescribed emoji anywhere in the file (defect class a does not apply — this CSV uses plain words/numbers in every option, no emoji characters at all in any column).
- No missing-apostrophe contractions found (dont/cant/wont/etc. all correctly apostrophized, e.g. "O'clock" is consistently correct).

Every row was individually read; nothing was sampled.

## 2. Concrete bugs found

### A. Duplicate multiple-choice options (defect class c) — 11 instances, same generator pattern

All occur in "What comes after [round number]?" questions at the start of each new decade-counting mission, where one distractor is accidentally duplicated into two of the four option slots, leaving only 3 genuinely distinct choices:

| Row | Lesson | Prompt | Options (1/2/3/4) | correct_answer |
|---|---|---|---|---|
| 19 | Counting to 30 | "What comes after twenty-nine?" | 28 / 40 / **30 / 30** | 3 |
| 25 | Counting to 40 | "What comes after thirty?" | 31 / 29 / **40 / 40** | 1 |
| 26 | Counting to 40 | "What comes after thirty-nine?" | 38 / **40** / 50 / **40** | 2 |
| 41 | Counting to 60 | "What comes after fifty?" | 51 / 49 / **60 / 60** | 1 |
| 49 | Counting to 70 | "What comes after sixty?" | 61 / 59 / **70 / 70** | 1 |
| 50 | Counting to 70 | "What comes after sixty-nine?" | 68 / **70** / 80 / **70** | 2 |
| 57 | Counting to 80 | "What comes after seventy?" | 71 / 69 / **80 / 80** | 1 |
| 65 | Counting to 90 | "What comes after eighty?" | 81 / 79 / **90 / 90** | 1 |
| 73 | Counting to 100! | "What comes after ninety-nine?" | **100** / 90 / 101 / **100** | 1 |
| 74 | Counting to 100! | "What comes after ninety?" | 89 / 91 / **100 / 100** | 2 |
| 99 | Ordering Numbers | "Order — thirty ten twenty. Smallest to biggest?" | **60 / 60 / 60 / 60** | 3 |

The `correct_answer` index does point at a *correct* value in every case except row 99 (see below), but the duplicated distractor wastes an option slot and makes the question easier than intended (effectively 3-choice instead of 4-choice). Note "Counting to 50" does not have this bug — the pattern is inconsistent even within itself, suggesting a one-off generator glitch per mission rather than a systemic template defect.

**Suggested fix:** replace the duplicated option in each of these 10 rows with a plausible distinct distractor (e.g. for row 19, change one of the "30"s to "29" or "31"; for row 73, change one "100" to "99").

### B. Row 99 — completely broken question, not just a duplicate (defect classes c + e + g)

`lesson_title: Ordering Numbers`, `prompt: "Order — thirty ten twenty. Smallest to biggest?"`, `correct_answer: 3`, options: `60 / 60 / 60 / 60`.

This is more severe than the other duplicate-option rows: **all four options are identical and none of them is even a number mentioned in the prompt** (the prompt is about ordering 30, 10, 20 — "60" never appears). A child cannot answer this question correctly or incorrectly in any meaningful sense; every option is the same wrong value. This looks like a generator failure that overwrote all four options with an unrelated value from a different question.

**Suggested fix:** replace with four distinct plausible answers to "which is smallest of thirty, ten, twenty" — e.g. `10 / 20 / 30 / Same`, with correct_answer pointing at "10".

### C. Content/theme mismatch inside a matching set (defect class f)

Row 143, `lesson_title: Subtraction to 20`, `prompt: "Match the take-aways!"`:
- pair_1: "Fifteen minus five" → "ten"
- pair_2: "Twenty minus ten" → **"ten shillings back"**
- pair_3: "Sixteen minus four" → "twelve"

This lesson is pure abstract subtraction (no money theme anywhere else in its 8 questions). Pair 2's right-side value suddenly introduces "shillings... back" (change-giving) language that has no basis in the prompt or the lesson, and breaks the pattern of its two sibling pairs which are plain numbers. Reads like a copy-paste bleed from the later "Change" lesson (mission 46, which legitimately uses "five coins back" phrasing).

**Suggested fix:** change pair_2_right to plain "ten" to match its siblings.

### D. Lesson theme drift within "Fact Families" (defect class f — human-judgment item, see §3)

The "Fact Families" lesson (rows 161–168) is explicitly built around the fact family **3, 4, 7** (established in Q1, Q2, and the matching question which is literally titled "Match the fact family of 3 4 7!"). But Q4 (row 164, "Five plus five is?") and Q5 (row 165, "Ten minus five is?") abruptly switch to an unrelated fact family (5, 5, 10) with no connection to 3-4-7, and no acknowledgement that a *different* family is now being introduced. A sharper-eyed Grade 1 lesson would either stick to 3-4-7 throughout (e.g. ask "7 − 4 = ?") or explicitly introduce the new family. Not a hard bug (math is correct), but a missed opportunity for thematic coherence that a teacher reviewing the lesson would flag.

## 3. Design / consistency observations needing a human decision

1. **Inconsistent distractor formatting within some option sets.** Row 27 ("Counting to 40": "Count down — forty thirty-nine ___?") has options `41 / 30 / 38 / Thirty-seven only`. The first three are bare numerals; the fourth switches to a spelled-out word plus the qualifier "only," which doesn't make semantic sense here (the "X only" pattern is used correctly elsewhere, e.g. "Cone only" for "which solid rolls," to mean "only this one, not others" — but there's no such multi-answer framing in row 27's simple countdown question). Reads oddly to a 6-7-year-old. Low severity but worth a cleanup pass if the team wants consistent option formatting.
2. **Correct answer often noticeably longer/more descriptive than distractors.** Many "what does X mean / what do we do" conceptual questions have a full, descriptive correct answer alongside short one-or-two-word distractors (e.g. row 220: distractors "Give up" / "Guess nine" / "Subtract two" vs. correct "Four plus four is eight… plus one — nine"; row 293: "Always exactly the same" / "Never measured" / "Wrong question" vs. correct "Maybe different — hands are different sizes"). This is a widespread pattern across the file, not isolated rows. It's pedagogically reasonable (the correct answer explains the concept) but also makes the right choice guessable by length alone for a child who hasn't fully learned the content. Human call on whether to rebalance distractor length.
3. **Ambiguous/confusing prompt wording** — a few prompts would likely need a teacher's clarification read aloud to a 6-year-old:
   - Row 285 ("Length: Long and Short"): *"A giraffe pencil is ___ than a mouse pencil?"* — the "giraffe pencil"/"mouse pencil" framing is confusing; it's unclear whether this means animal-shaped pencils or is a garbled metaphor for "a giraffe is longer than a mouse." Recommend rewording to something concrete, e.g. "A giraffe's neck is ___ than a mouse's tail?"
   - Row 553 ("Number Puzzles"): *"More than forty less than fifty six ones — what number?"* — missing punctuation between "fifty" and "six ones" makes this read as a run-on ("fifty six" could be misread as the number 56). A comma ("...less than fifty, six ones...") would remove the ambiguity.
   - Row 556 (same lesson): *"More than twenty less than twenty-two?"* — same missing-comma pattern, lower severity since there's no digit-adjacency ambiguity.
4. **`count_emoji_or_image` / `target_count` / `target_word` columns are entirely unused** in this file. If the question-rendering engine expects a "counting with images" mechanic to exist somewhere in Grade 1 Math, confirm it's intentionally absent from this CSV (e.g. delivered via a different question type/file) rather than missing content.

## 4. Overall quality verdict

Grade 1 Math is in noticeably better shape than the Playgroup/PP1/PP2 tier's pre-audit state: there is **no CSV comma-shift corruption, no bare-emoji answers, no broken/unsolvable matching questions, and no answer-key index bugs** (every `correct_answer` resolves to a non-empty, index-valid option) anywhere in its 624 rows. Cultural and local relevance is consistently strong and age-appropriate throughout — Kenyan shillings, mangoes, maize, beans, chapati, market/kiosk shopping, and a recurring friendly "Leo" character are used naturally rather than generic Western stand-ins, and difficulty genuinely tracks the CBC Grade 1 syllabus (counting to 100, tens/ones place value, addition/subtraction to 20, halves/quarters, shapes, time to the half-hour, Kenyan money, simple data/pictographs). The real defects that do exist are narrow and mechanical: a repeating "duplicate decade distractor" generator glitch in exactly 10 "what comes after [round number]" questions (reduces a 4-choice question to effectively 3 choices but doesn't break correctness), one genuinely broken question (row 99, all four options identical and unrelated to the prompt — this one needs a real fix, not just a nice-to-have), one stray money-themed matching pair inside an otherwise money-free subtraction lesson, and a handful of wording/punctuation rough edges. None of these reach the severity or frequency seen in the pre-audit Playgroup/PP1/PP2 tier; this file reads as substantially cleaner, and the fixes above are small and isolated rather than systemic.
