# Grade 2 English Content Audit

**File audited:** `movie docs plus csvs/grade 2 english csv questions v3.csv`
**Method:** Parsed with PHP `fgetcsv()` (not naive comma-splitting), every field of every row checked programmatically against its semantic meaning, then every row read manually end-to-end exactly as a child/teacher would encounter it in-app.

## 1. Coverage confirmation

- Total lines in file: 625 (1 header + 624 data rows). All 624 data rows parsed successfully with `fgetcsv()` — **zero column-count mismatches** (every row resolved to exactly 19 fields).
- Rows group cleanly into **78 missions** (lessons), each with exactly 8 rows in the fixed pattern: 5× `multiple_choice`, 1× `fill_in_blank`, 1× `matching`, 1× `multiple_choice` (78 × 8 = 624 — matches the file size exactly).
- Question type totals: 468 `multiple_choice`, 78 `fill_in_blank`, 78 `matching`.
- **Asset verification:** every `prompt_image` / `prompt_audio` filename follows the exact expected pattern `g2e_q{position}_m{missionNumber}.webp` / `.mp3` with no exceptions across all 624 rows (programmatically verified, not just spot-checked). Image folder contains 624 `g2e_*` files, audio folder contains 624 `g2e_*` files — counts match 1:1. No missing or mismatched assets.
- No parse issues, no truncated rows, no stray trailing rows.

### Automated structural checks performed (all clean — 0 hits unless noted)
- Bare-emoji-only answers/options/pairs/target_word: **0 found**.
- Duplicate multiple-choice options within a question: **0 found**.
- `correct_answer` index (1-based into option_1..4) out of range or pointing to an empty option, across all `multiple_choice` and `fill_in_blank` rows: **0 found**.
- Matching-row duplicate values on the same side (the exact bug class found in the Playgroup English Rhyme Time lessons): **0 found** across all 78 `matching` rows — every `pair_1/2/3_left` triple and `pair_1/2/3_right` triple is unique within its row.
- Matching column-shift (pair data leaking into `target_count`/`target_word`, or pairs left empty): **0 found** — all 78 matching rows have all three pairs fully populated in the correct columns, and `target_count`/`target_word` are empty on every matching row (as expected for this question type).
- Empty `prompt`, `prompt_image`, or `prompt_audio`: **0 found**.
- `target_word` is empty on all 78 `fill_in_blank` rows — this is **not a bug**: this file's `fill_in_blank` mechanic is implemented via `option_1..4` + a 1-based `correct_answer` index (identical mechanic to multiple_choice), so `target_word`/`count_emoji_or_image`/`target_count` are simply unused filler columns for this question type in this file. Verified consistent across all 78 rows.

This file is structurally the cleanest of the CSVs I'd expect to see in this pipeline — none of the recurring defect classes (a/b/c/d/e from the brief) that have been found elsewhere in this curriculum appear here.

## 2. Concrete content bugs found

Two real content issues, both minor (not blocking, not mis-keyed, not broken mechanically):

### Bug 1 — Odd/off-register distractor word
- **Row 477, Mission 60 "Antonyms"**, prompt: *"What is the antonym of open?"*
- Options: `1: Door | 2: Wide | 3: Shut-eye | 4: Close` (correct = #4 "Close")
- **Problem:** "Shut-eye" is an informal idiom meaning *sleep*, not a word that pairs with "open" at all (it doesn't describe doors, books, eyes-as-objects, or anything in the question's frame). It reads as a stray, unexplained word to a 7-8-year-old — confusing rather than a clean wrong-but-plausible distractor. Every other option in this question (and in the rest of this lesson) is a plain, concrete adjective.
- **Suggested fix:** Replace "Shut-eye" with a plain, on-topic distractor such as "Locked" or "Narrow" (keeping "Door" and "Wide" as the other distractors, which are fine).

### Bug 2 — Lesson title doesn't match its own question content
- **Mission 12, lesson title "Two-Syllable Words"** (rows 90–97).
- Of the 8 questions in this lesson, only 2 are actually about two-syllable words (R90 "rabbit" = 2, R94 "pencil" = "Pen-cil"). The other content-bearing questions are about **three-syllable** words: R91 "banana" (3), R92 "elephant" (3), R95 FIB "Um-brel-la has ___ syllables" (answer: three), R97 "Umbrella has how many claps?" (answer: 3). The matching row (R96) also teaches one-, two- *and* three-syllable examples (Cat/Tiger/Banana), i.e. general syllable counting, not specifically "two."
- **Problem:** A teacher previewing this lesson by its title would expect every example to be a two-syllable word; instead the majority of worked examples (banana, elephant, umbrella) are three syllables, which could confuse a child who is told the lesson is about "two" while being quizzed on three repeatedly.
- **Suggested fix:** Either rename the lesson to something like "Counting Syllables" / "Syllables: One, Two, Three" to match its actual (broader) content, or swap the banana/elephant/umbrella examples for genuinely two-syllable words (e.g., tiger, rabbit, pencil, paper) to match the stated title — note "Syllables: Clapping Words" (Mission 48) and "Breaking Big Words" (Mission 49) already cover multi-syllable breakdown later in the year, so Mission 12 could stay strictly two-syllable without losing curriculum coverage.

No other mismatches were found: every other `fill_in_blank`'s blank word matches its lesson's taught concept, every `matching` row's left/right pairs are topically coherent and non-duplicated, and every `multiple_choice` correct-answer index resolves to a genuinely correct, unambiguous answer (I manually verified phonics keys — digraph/blend/diphthong sounds, long-vowel spelling patterns — irregular plurals/verbs, grammar terms, folktale plot points, and all "Year Review"/"Celebration" recap questions).

## 3. Design / consistency observations (not bugs)

- **Review/celebration missions intentionally recycle earlier content.** Missions 26 ("Term 1 English Celebration!"), 50 ("Assessment Challenge!"), 51 ("Term 2 English Celebration!"), 72–74 ("Year Review: Phonics/Grammar/Comprehension"), and 77 ("Year Review Grand Quiz") re-ask near-identical questions from earlier missions (e.g., "The main idea is like what? → An umbrella" appears in both Mission 18 and Mission 26, with one distractor swapped). This reads as deliberate spaced-repetition design for milestone/review lessons, not accidental duplication — flagging for visibility per the audit brief's defect class (g), but it is not something I'd recommend "fixing."
- **Vocabulary/grammar-term pacing is ambitious for CBC Grade 2.** Terms like *homonyms*, *synonyms*, *antonyms*, *contractions*, *apostrophes/possessives*, *adverbs*, *subject/predicate*, *context clues*, and *dictionary guide words* are usually Grade 3–4 material in many curricula. The lessons do teach the terms explicitly before testing them (so a child using the app in order is never blindsided), and simplified definitions are used throughout (e.g., "homonyms share spelling, different meanings" — technically closer to "homographs," but an appropriate simplification for this age). This is consistent, deliberate curriculum-pacing, not a bug — just worth the curriculum team's awareness if CBC Grade 2 standards are being checked against the official syllabus.
- **Two unrelated folktales (Missions 68 "The Clever Rabbit" and 69 "The Kind Woodcutter") are classic international fable motifs** (trickster-outwits-predator-via-reflection; honest-woodcutter-and-the-magic-axe/spirit) presented without a specific cultural label, in contrast to Mission 44 ("The Hare and the Elephant"), which is explicitly tagged as "A Kenyan folktale" in its own correct answer. Not wrong, just an inconsistency in whether provenance is called out — worth a decision on whether all three should be explicitly localized/attributed the same way.
- `count_emoji_or_image`, `target_count`, and `target_word` columns are **entirely unused (always empty)** throughout this file, confirmed — because this file only uses `multiple_choice` / `fill_in_blank` (option-index based) / `matching` mechanics. This is fine and consistent, just noting for anyone cross-referencing the 19-column spec against a file that doesn't exercise every mechanic.

## 4. Overall quality verdict

Grade 2 English is in excellent shape and is ready for a classroom. Mechanically it is the cleanest file I've seen flagged for this kind of audit in this curriculum: every one of the 624 rows parses correctly, every correct-answer index resolves to a real, unambiguous, pedagogically correct option, every matching question has three genuinely distinct, non-duplicated pairs in the right columns, and every image/audio filename is present and correctly paired to its row. Content-wise the 78 missions form a coherent, well-sequenced Grade-2 arc — phonics (digraphs, blends, long vowels, diphthongs) → fluency and comprehension strategies → core grammar (nouns, verbs, pronouns, adjectives, sentence types, prepositions, contractions, possessives) → writing (paragraphs, letters, poems) → two Kenyan/African-flavoured folktale reading units and two generic fable units → vocabulary (synonyms/antonyms/homonyms/context) → dictionary skills → spelling → a full, well-structured review and graduation arc — with good use of local, relatable references (mangoes, Nairobi, savanna, village life) throughout. The only two issues worth a developer's attention are cosmetic: one confusing off-register distractor word ("Shut-eye" in the Antonyms lesson) and one lesson whose title ("Two-Syllable Words") undersells/misdescribes the broader one-through-three-syllable content it actually teaches. Neither blocks a child from completing the lesson correctly, and both are trivially fixable without touching the CSV's structure or any other row.
