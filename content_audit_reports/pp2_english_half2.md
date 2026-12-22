# PP2 English Content Audit — Second Half (sorted positions 61–120)

**Scope:** `database/csv_imports/pp2_english`, 120 files total, sorted alphabetically with `ls | sort`. Positions 61–120 resolve to the 60 files `PP2-ENG-X.40_*.csv` through `PP2-ENG-X.99_*.csv` (string-sort puts `X.100`–`X.120` and `X.21`–`X.39` ahead of `X.40`–`X.99`). Every one of these 60 files was read in full, row by row, via PHP's real `fgetcsv()` (never naive comma-splitting), cross-checked against `app/Services/QuestionBankCsvImporter.php` to confirm how each column is actually consumed at import time. Read-only — no CSV files were edited, no git commands were run.

## 1. Coverage confirmation

- Files audited: all 60 of `PP2-ENG-X.40_PP2_English_Midway_Master_40.csv` … `PP2-ENG-X.99_Writing_Letter_Tracing_99.csv`.
- `X.40`–`X.50` (11 files) use a 6-row format: 3× `multiple_choice` + 3× `sorting` (the importer silently maps CSV `question_type=sorting` to the `matching` mechanic — see importer lines ~118–124).
- `X.51`–`X.99` (49 files) use a 3-row format: 1× `multiple_choice` + 1× `speak_repeat` + 1× `matching`.
- Header row verified identical to the spec on every file; every data row parsed to exactly 19 columns via `fgetcsv()` (no row had a wrong column count, so there is no "classic" unquoted-comma shift anywhere in this half — see finding #1 for a shift bug of a different, more insidious kind that a column-count check alone cannot catch).
- Correctness of every `multiple_choice` answer index, every `sorting`/`matching` pair, every `speak_repeat` phrase, and every prompt's wording was checked by hand against the stated lesson skill.

## 2. Concrete bugs found

### Bug #1 (CRITICAL, systemic) — Every "matching" row in all 49 files X.51–X.99 is column-shifted, silently dropping the first pair

Verified with a throwaway `fgetcsv()` script (`scratchpad/checkmatch.php`, deleted after use). Every `matching` data row in `X.51` through `X.99` is authored with two fewer leading blank columns than the header requires. The row still totals the correct 19 columns (so a naive "column count === 19" check — which is what a careless audit would run — passes it clean), because the author also dropped the third pair to compensate. The actual effect:

- The first pair's **left** value lands in `target_count` and its **right** value lands in `target_word` — two columns the importer's `matching` branch (`createQuestionOptions()`, the `if ($type === 'matching')` block) never reads.
- What the CSV calls `pair_1_left/right` is really the *second* authored pair, and `pair_2_left/right` is really the *third*.
- `pair_3_left/right` is empty.

Net result: **every single matching exercise in all 49 lessons imports with only 2 of its intended 3 pairs** — the first item is silently discarded. Example, `PP2-ENG-X.51_Underwater_SH_Digraph_Ship_51.csv` row 4:

```
matching,...,Match sea SH!,,,1,,,,,,SHIP,🚢,FISH,🐟,SHELL,🐚,,
```
fgetcsv assigns: `target_count='SHIP' target_word='🚢'` (dropped), `pair_1=[FISH/🐟]`, `pair_2=[SHELL/🐚]`, `pair_3=[empty]`. The lesson is called "SH Digraph **Ship**" and the word "SHIP" never actually appears as a matchable pair in the live question.

This is not an isolated typo — it is baked into every one of the 49 files the same way (confirmed file-by-file, full list below), strongly suggesting the "matching" row template used to generate this whole batch had the offset wrong from the start.

**Affected files (all 49):** X.51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 98, 99.

**Fix:** insert two additional leading blank fields before the pair data in every `matching` row of these 49 files (i.e. populate `target_count`/`target_word` as blank and shift the 3 pairs into `pair_1_left`…`pair_3_right`), restoring the dropped first pair.

### Bug #2 — Bare-emoji correct answer with no word label (recurring class, 7 files)

In each of these, the **correct** `multiple_choice` option (index 1) is a lone emoji with no accompanying word, while the sibling distractor options are plain text — so the one option the lesson wants the child to learn to read is the only one with no word to read:

- `PP2-ENG-X.51_Underwater_SH_Digraph_Ship_51.csv` row 2: `option_1='🚢'` vs `SUBMARINE`, `BOAT`. Prompt asks to identify "SHIP" — the word never appears.
- `PP2-ENG-X.52_Underwater_Story_Three_Little_Pigs_52.csv` row 2: `option_1='🧱'` vs `First Pig`, `Second Pig`.
- `PP2-ENG-X.58_Storybook_Tortoise_and_Hare_58.csv` row 2: `option_1='😴'` vs `He fell down`, `He ran wrong way`.
- `PP2-ENG-X.74_Safari_Story_Three_Pigs_74.csv` row 2: `option_1='🧱'` vs `Straw House`, `Stick House`.
- `PP2-ENG-X.83_Pirate_Cove_SH_Digraph_83.csv` row 2: `option_1='🚢'` vs `SUB`, `BOAT`.
- `PP2-ENG-X.94_Safari_Story_Tortoise_Hare_94.csv` row 2: `option_1='🐢'` vs `Sleep in a race`, `Be angry`.
- `PP2-ENG-X.98_Storybook_Three_Pigs_98.csv` row 2: `option_1='💨'` vs `It stood firm`, `Nothing`.

**Fix:** give each of these correct answers a text label matching its sibling options' style, e.g. `SHIP 🚢`, `Third Pig 🧱`, `He Fell Asleep 😴`, `Third Pig 🧱`, `SHIP 🚢`, `Never Give Up 🐢`, `Blew Away 💨`.

### Bug #3 — Same bare-emoji problem inside matching pairs (4 files)

Within the (already pair-dropped, see Bug #1) matching rows, one side of one surviving pair is a bare emoji while its sibling pairs are fully worded:

- `PP2-ENG-X.58_Storybook_Tortoise_and_Hare_58.csv` row 4: pair "Tortoise 🐢" ↔ `🚶‍♂️` (bare — should read something like "Walked Steadily").
- `PP2-ENG-X.64_Pirate_Grammar_Pronouns_64.csv` row 4: pair `👧` (bare) ↔ "SHE", next to "Captain 🏴‍☠️"↔HE and "Crew 👥"↔THEY (should be e.g. "Lady 👧").
- `PP2-ENG-X.90_Superhero_Pronouns_90.csv` row 4: pair `👦` (bare) ↔ "HE", next to "Girl Hero 👧"↔SHE and "Team 🦸"↔THEY (should be e.g. "Boy Hero 👦").
- `PP2-ENG-X.98_Storybook_Three_Pigs_98.csv` row 4: pair `🧱` (bare) ↔ "Safe", next to "Straw House 🌾"↔Blew Down and "Wolf 🐺"↔Huff & Puff (should be "Brick House 🧱").

### Bug #4 — Duplicate milestone-trophy options, identical and bare (2 files; known "Master/Champion" milestone class)

- `PP2-ENG-X.60_PP2_English_Super_Master_60.csv` row 2 (`multiple_choice`): `option_1`, `option_2`, `option_3` are all `🏆` — three identical, wordless options. The question is mechanically meaningless (any tap "wins").
- `PP2-ENG-X.80_PP2_English_Century_Master_80.csv` row 2: same pattern, three identical `🏆` options.

**Fix:** give each option distinct, worded content (or convert these celebratory rows to a non-choice "tap to continue" mechanic instead of `multiple_choice`).

### Bug #5 — Duplicate matching right-side values, pre-dating the shift bug (2 files)

Independent of Bug #1, the *original* 3-pair design in these two files already has two pairs sharing identical right-side text, which remain duplicated among the 2 pairs that do survive the shift:

- `PP2-ENG-X.52_Underwater_Story_Three_Little_Pigs_52.csv` row 4: authored pairs are Brick🧱/Safe, Straw🌾/**Blew Away**, Stick🪵/**Blew Away** — the two "Blew Away" entries are identical text, so the surviving matching pairs (Straw, Stick) can't be told apart by their right-side label.
- `PP2-ENG-X.80_PP2_English_Century_Master_80.csv` row 4: authored pairs are Mission 80/Century Master, Phonics & Grammar/**Mastered**, Reading Fluency/**Mastered** — same duplicate-right problem.

**Fix:** make each right-side value unique, e.g. "Straw → Blew Away First" / "Stick → Blew Away Second", or "Phonics & Grammar → Mastered ✅" / "Reading Fluency → Fluent ✅".

### Bug #6 — CSV quote-escaping corruption bakes literal stray quote marks into the on-screen prompt (verified with fgetcsv)

`PP2-ENG-X.75_Nursery_Rhyme_Digraphs_75.csv` row 2 (`multiple_choice`). Raw cell: `"""Sing: """"Hickory Dickory Dock"","" the mouse ran up the ___""""?"""`. The author tried to embed a quoted rhyme title inside the prompt but escaped the quotes incorrectly. `fgetcsv()` decodes this to the literal string:

```
"Sing: ""Hickory Dickory Dock"," the mouse ran up the ___""?"
```

i.e. the child-facing prompt text itself contains stray `"` characters baked in as visible text, not just quoting syntax — it will render garbled on screen instead of a clean sentence like `Sing: "Hickory Dickory Dock," the mouse ran up the ___?`

**Fix:** rewrite the prompt cell with correct CSV escaping (or simply drop the internal quotation marks around the rhyme title) so it parses to clean prose.

### Bug #7 — Misspelled target word in the prompt text itself

`PP2-ENG-X.93_Safari_Digraphs_93.csv` row 2 (`multiple_choice`): prompt reads *"Which safari word starts with CH: **CHETAH** or FISH?"* — missing the second "E"; the correct answer option is spelled correctly as `CHEETAH 🐆`. A phonics lesson that misspells the very word it's teaching, in the question itself, is a direct credibility problem for a reading app.

**Fix:** change "CHETAH" to "CHEETAH" in the prompt.

### Bug #8 — Confusing / illogical prompt wording

`PP2-ENG-X.81_Dinosaur_Phonics_AT_Family_81.csv` row 2: prompt reads *"Which dino hatches a CAT?"* — dinosaurs do not hatch cats; the sentence doesn't parse as a sensible question for a 5–6 year-old (likely intended something like "Which pet does Dino find: a CAT?"). Flagging as a confusing prompt a careful teacher would rewrite.

## 3. Design / consistency observations (not hard bugs)

- **Recurring 🦶 (foot) emoji standing in for the word "MAT"** in matching pairs across `X.67`, `X.76`, `X.81`, `X.96`, `X.99`. There is no dedicated "mat" emoji in Unicode, so this is a deliberate, consistent workaround rather than a random error — but a foot icon alone doesn't visually suggest "mat" to a pre-reader relying on the picture. Worth a second look if better art assets are ever added.
- **Cosmetic inconsistency in multiple_choice styling**: some correct answers are decorated with a trailing emoji (e.g. `IN 🌳`, `ON ✏️`) while sibling wrong options are plain text with no emoji at all (`UNDER`, `AT`). This isn't incorrect, but it does mean a savvy child could learn to "pick the option with the emoji" rather than reading the word — a subtle shortcut around the actual phonics/vocabulary skill being tested.
- **Whimsical anachronisms** in the Dinosaur reskin sub-series ("Dino's pet DOG" in `X.82`, a dinosaur having a "pet" at all) are harmless creative license for a themed reskin, not confusing content, but they sit oddly next to otherwise straightforward CVC-blending content.
- **X.40–X.50 "sorting" rows are clean.** Every pair in every sorting row across all 11 files in that format was verified unique/correct with no column-shift, no duplicates, and sensible category groupings (a couple of rows intentionally group two left-items under one shared right-side category label, e.g. two "CH at Beginning" items — that's correct pedagogical grouping, not a bug).
- **The known "core lessons are clean, X-series reskins carry the defects" pattern holds exactly here.** Every file in this half is an `X`-series reskin file, and 100% of the serious findings (the systemic shift, every bare-emoji instance, both duplicate-trophy milestones, the quote corruption, the misspelling) occur in this reskin layer.
- Multiple_choice distractors like "BOOKES", "PLANETES", "ROCKETES", "LIONES", "BALLES" are **intentional misspelled distractors** for plural-noun lessons (testing "which spelling is correct"), not typos — confirmed these are deliberate, not flagged as bugs.

## 4. Quality verdict

This half of `pp2_english` is let down by one severe, 100%-systemic defect — the matching-row column shift present in every single one of the 49 `X.51`–`X.99` files — which quietly removes a third of the content from every matching mini-game in this range without throwing any error a column-count check would catch; this alone justifies re-generating or hand-patching all 49 matching rows before this content reaches a child. Layered on top of that are a tight, repeating family of smaller but real defects — seven bare-emoji "correct answers" with no readable word, two "three identical trophy emoji" milestone questions, two duplicate-right matching pairs, one badly garbled prompt from a quoting mistake, and one outright misspelling of the word being taught — concentrated, as in every sibling book audited so far, almost entirely in the X-series reskin lessons rather than in plain numbered content. The underlying lesson design (phonics digraphs, word families, pronouns, prepositions, plurals, sight words, storybook retellings) is pedagogically sound and the multiple_choice answer keys are all verified correct; what's broken is execution — a template bug and a cluster of copy-paste emoji shortcuts — not the curriculum itself. None of it is unfixable, but as written, a Kenyan parent previewing these 49 matching games would see their child's exercises quietly missing a third of their content every time, and would hit a handful of bare-icon "guess what this means" answers and one visibly garbled nursery-rhyme question along the way.
