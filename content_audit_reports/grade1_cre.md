# Grade 1 CRE — Full Curriculum Content Audit

**File audited:** `movie docs plus csvs\grade 1 cre csv questions v3.csv`
**Audit date:** 2026-12-22
**Method:** Parsed with PHP `fgetcsv()` (not naive comma-splitting) and read in full, row by row, by four independent reviewers each covering a contiguous, lesson-boundary-aligned slice of the file, applying the same Kenyan-Grade-1-teacher/parent lens and the same defect checklist (a–h) to every row.

## 1. Coverage Confirmation

- **Total data rows in file:** 624 (rows 2–625; row 1 is the header)
- **Total data rows read:** 624 / 624 (100% — no sampling)
  - Rows 2–161: 160/160 read
  - Rows 162–313: 152/152 read
  - Rows 314–473: 160/160 read
  - Rows 474–625: 152/152 read
- **Column count:** Header has 19 columns (`question_type,lesson_title,prompt,prompt_image,prompt_audio,correct_answer,option_1,option_2,option_3,option_4,count_emoji_or_image,target_count,target_word,pair_1_left,pair_1_right,pair_2_left,pair_2_right,pair_3_left,pair_3_right`). Every one of the 624 data rows parsed to exactly 19 columns via `fgetcsv()` — **zero column-count mismatches, zero CSV comma-shift corruption detected anywhere in the file.** This includes the "Feeding the Five Thousand" mission and other crowd-count-prone Bible stories, which all spell counts as words ("Five thousand," "Three," "Twelve") rather than digits-with-commas, so there is no comma-in-number corruption risk in this file.
- **Mission structure confirmed:** The file covers 78 missions (lesson_title groups), each almost always structured as 5× `multiple_choice`, 1× `fill_in_blank`, 1× `matching`, 1× `multiple_choice` (review), progressing from "Welcome to Grade 1 CRE!" (mission 1) through Creation, Patriarchs, Exodus, prayer, memory verses, the Nativity, Jesus's ministry, parables, miracles, Holy Week, the Resurrection/Ascension, Christian living, and finishing at "Graduation: Faith Champions!" (mission 78).
- **No parse issues, no truncated rows, no encoding problems** were found by any of the four reviewers.

## 2. Concrete Bugs Found

Across all 624 rows, the audit found **5 issues total, all minor (grammar/phrasing/vocabulary-level), zero structural or theological bugs**, and none of the historically recurring defect classes seen in the Playgroup/PP1/PP2 CRE audits (no bare-emoji answers, no comma-shift corruption, no duplicate MC options, no duplicate matching pairs, no missing possessive apostrophes).

1. **Row 12** — lesson_title: *"God Creates the World"*
   Prompt: *"On which day did God make the sun moon and stars?"*
   Issue: Missing commas in the list — should be "the sun, moon, and stars". Grammar only; does not affect meaning or playability.
   Suggested fix: `On which day did God make the sun, moon, and stars?`

2. **Row 514** — lesson_title: *"Christian Living: Helping Others"*
   Prompt: *"See a heavy basket what do helping hands do?"*
   Issue: Ungrammatical run-on fragment, missing the conditional opener ("When you") and a comma. Could confuse an early reader.
   Suggested fix: `When you see a heavy basket, what do helping hands do?`

3. **Row 517** — lesson_title: *"Christian Living: Helping Others"*
   Prompt: *"See a friend fall what do you do?"*
   Issue: Same construction problem as Row 514.
   Suggested fix: `When you see a friend fall, what do you do?`

4. **Row 525** — lesson_title: *"Christian Living: Praying Every Day"*
   Prompt: *"What is praying for others called?"* — correct_answer: "Intercession" (distractors: Interruption / Decoration / Vacation)
   Issue: "Intercession" is a five-syllable theological term well above active Grade 1 (6–7-year-old) vocabulary. The rhyming distractors suggest the question was designed as a sound-alike phonics game, but the underlying concept has no supporting explanation in the prompt itself, so a child who doesn't already know the word has no way to reason to it — it becomes a guess rather than a comprehension check.
   Suggested fix: Either simplify away from requiring the term (e.g., ask "What do we call praying FOR other people?" with simpler distractors), or keep the word but add a one-clause gloss in the prompt so it's teachable in context, e.g. "Praying for other people is called ___ (helping-prayer)."

5. **Row 613** — lesson_title not independently re-confirmed by top-level review but reported in the 474–625 chunk
   Prompt: *"What happened Easter morning?"*
   Issue: Missing preposition — should be "What happened **on** Easter morning?"
   Suggested fix: `What happened on Easter morning?`

No other rows contained bugs. Specifically, the following checklist items (a–h) returned **zero findings across all 624 rows**:
- (a) Bare-emoji answers/options — none found anywhere; every option and correct_answer is a descriptive word/phrase.
- (b) CSV comma-shift corruption — none; confirmed via fgetcsv column counts on every row.
- (c) Duplicate/identical MC options within a question — none found in any multiple_choice or fill_in_blank row, including all review/milestone-style questions (missions ~71–78, "Graduation: Faith Champions!" arc).
- (d) Duplicate matching left/right values — none found across all ~78 matching-type rows checked; every matching question is mechanically solvable with 3 distinct right-side values.
- (e) Missing possessive apostrophes — none found; "God's," "Jesus'," "Abraham's," "Moses' mother," "Thomas'," "Zacchaeus'," "Jericho's," etc. are all correctly apostrophized throughout.
- (f) Theological accuracy / age-appropriateness — no doctrinal errors found anywhere. Notably, sensitive content (Good Friday/Gethsemane/crucifixion in missions ~54–56, Easter/Resurrection, Ascension, Pentecost) was handled with deliberate care for 6–7-year-olds: no gore or graphic suffering, the Last Supper omits wine/blood imagery (bread = body only), and the crucifixion is framed through forgiveness and love rather than violence. Doubting Thomas, the Road to Emmaus, Zacchaeus (fourfold restitution and giving half to the poor correctly kept as two distinct facts), and all parables/miracles check out faithfully against scripture at an age-appropriate simplification level.
- (g) Content/topic mismatches, mislabeled distractor buckets, grammar (beyond items 1–5 above) — none found. All multiple_choice `correct_answer` indices (1–4) were verified to point to the semantically correct option text, with no index/content mismatches anywhere in the file.
- (h) Cultural/local relevance — generally strong (mama, sweeping, fetching water, sharing food, caring for grandma, inviting a friend to Sunday school, cap-and-gown graduation imagery — all normal Kenyan classroom/home touchpoints). Two harmless, clearly-wrong distractors worth a passing mention rather than a fix: Row 226 uses "It snowed" as an obviously-incorrect distractor (snow is unfamiliar in Kenya, but it's unambiguously the wrong answer, so no confusion risk); Row 227 uses "In a basket on the river" (a deliberate Moses-story callback) as a wrong-answer distractor for where baby Jesus slept — a clever cross-reference distractor, not a factual error, though a very literal-minded child could briefly blend the two stories.

## 3. Design & Consistency Observations

- **Structural consistency is excellent.** Nearly every one of the 78 missions follows the same 8-question skeleton (5 MC, 1 fill-in-blank, 1 matching, 1 MC review), which makes the file easy to audit and should make it easy to maintain.
- **Continuity touches are present and correct.** E.g., Row 205 ("How many verses did we hide in our hearts this term?" → "Three") correctly reflects the three memory-verse missions (Genesis 1:1, Psalm 23:1, John 3:16) that preceded it — a nice pedagogical reinforcement, not a bug.
- **Numeric/crowd-count Bible stories were handled safely.** The "Feeding the Five Thousand" mission and similar stories spell numbers as words, avoiding the comma-in-number CSV corruption pattern this audit was specifically watching for (per the brief's concern about "feeding 5,000"-style fields). This is good defensive CSV authoring and should be the template for any future content additions.
- **Sensitive theological content (crucifixion, resurrection, ascension) is written with real editorial care** for the target age group — this is a noticeably more mature treatment than the historically buggy Playgroup/PP1/PP2 CRE content referenced in the audit brief.
- **Vocabulary-level drift** is the one recurring soft issue worth flagging as a pattern, not just a one-off: Row 525's "Intercession" is the single clearest case, but it's worth a vocabulary-level pass across the "Christian Living" and prayer-themed missions (roughly missions 17–19 and 75–76) to make sure no other advanced theological terms slipped in without being taught in the prompt first.
- **Minor prompt-grammar slips cluster in one mission** ("Christian Living: Helping Others," rows 514 & 517), suggesting these two questions were likely drafted or edited in a rush relative to the rest of the file — worth a quick dedicated proofread pass on just that mission rather than assuming it's representative of the whole set.

## 4. Overall Quality Verdict

Grade 1 CRE is, by a wide margin, the cleanest and most carefully constructed content set audited under this process so far. Across all 624 rows spanning 78 missions, there is not a single structural bug (no bare-emoji answers, no CSV comma-shift corruption, no duplicate multiple-choice options, no unsolvable matching questions, no missing possessive apostrophes), and — most importantly for a CRE curriculum reaching 6–7-year-olds — there are no theological errors and no instances of content that is too graphic, scary, or confusing for the age group; sensitive material like the crucifixion and resurrection is handled with genuine pedagogical care. The only defects found were five minor, cosmetic issues (two ungrammatical run-on prompts, two missing-word/missing-comma prompts, and one vocabulary term — "Intercession" — pitched above Grade 1 level), none of which block shipping and all of which have one-line fixes. This file is ready for children to use as-is; the five noted items are worth a quick polish pass but are not urgent blockers.
