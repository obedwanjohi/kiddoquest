# Grade 3 CRE Content Audit

**File audited:** `movie docs plus csvs/grade 3 cre csv questions v3.csv`
**Method:** Parsed with PHP `fgetcsv()` (not naive shell splitting), dumped to a field-by-field readable transcript, then read start to finish, row by row, in full. Cross-checked with targeted automated scans for every bug class in scope plus live filesystem checks against the `images/` and `audio/` asset folders.

## 1. Coverage confirmation

- **Total data rows:** 624 (plus 1 header row = 625 lines), matching the expected file size exactly.
- **Structural integrity:** every row parsed to exactly 19 columns — zero column-count mismatches, zero signs of comma-shift anywhere in the file.
- **Mission structure:** 78 missions × 8 questions each, no gaps, no mission with fewer/more than 8 rows, mission numbers run contiguously 1–78 matching `_m<N>.` in every `prompt_image`/`prompt_audio` filename.
- **Question-type mix:** 468 `multiple_choice` + 78 `fill_in_blank` + 78 `matching` = 624. Every mission follows the same template (6 MC + 1 fill-in-blank + 1 matching).
- **Lesson titles:** 78 unique lesson titles, one per mission, no accidental duplicates.
- **Asset integrity:** every one of the 624 `prompt_image` and 624 `prompt_audio` filenames was checked against the actual files in the sibling `images/` and `audio/` folders — all exist. Zero missing assets.
- **Every row was read in full** (all 624 rows, every populated field) — no sampling was used. I additionally ran automated sweeps (described below) as a second, independent check layer on top of the manual read, specifically for: bare-emoji answers, duplicate MC options, duplicate matching-pair values, missing possessive apostrophes, `correct_answer` indices pointing at empty/out-of-range options, and common contraction/typo patterns.

No parse issues, no encoding problems, no truncated rows.

## 2. Concrete bugs found

Only two genuine content bugs turned up in the entire 624-row file — remarkably clean, consistent with the Grade 1 CRE baseline.

**Bug 1 — Typo in a matching-pair value**
- **Row 287**, mission 36, lesson *"Jonah: Mercy for All"*, prompt *"Match Jonah!"*
- `pair_3_right` reads **`mergy given`** — should be **`mercy given`**.
- CSV line 288: `matching,Jonah: Mercy for All,Match Jonah!,g3c_q7_m36.webp,g3c_q7_m36.mp3,1,,,,,,,,The call,go to Nineveh,The run,tarshish ship,The result,mergy given`
- **Suggested fix:** change `mergy given` → `mercy given`.
- (Same row, lower priority: `pair_2_right` reads `tarshish ship` — "Tarshish" is a proper noun/place name and should be capitalized: `Tarshish ship`.)

**Bug 2 — Fill-in-blank answer contradicts the Bible verse it quotes**
- **Row 622**, mission 78, lesson *"Graduation: Level 3 Complete!"*, prompt *"Well done good and faithful ___"*
- This is a verbatim lead-in to Matthew 25:23 ("Well done, good and faithful **servant**"), a verse children in this program have very likely memorized or heard quoted exactly. But `correct_answer` is index 2, i.e. **`champion`** — not "servant." The actual word "servant" only appears mangled as `option_1`: **`servant man`** (an odd, non-biblical phrasing that functions as a wrong-answer distractor).
- CSV line 623: `fill_in_blank,Graduation: Level 3 Complete!,Well done good and faithful ___,g3c_q6_m78.webp,g3c_q6_m78.mp3,2,servant man,champion,student,worker,,,,,,,,,`
- **Why this matters:** a child who knows the actual Bible verse will answer "servant" and be marked wrong, because the app has silently swapped the correct word for the program's own "faith champion" branding language. This blurs fabricated/branding text with direct Scripture quotation — exactly the kind of thing a careful Grade 3 CRE reviewer should catch.
- **Suggested fix:** either (a) change the prompt to something that isn't a verbatim Bible quote, e.g. *"What did the heroes of faith become?"* with "champion" as a legitimate thematic answer, or (b) keep the verse quote and make "servant" the correct answer (dropping the "man" from the distractor so it reads cleanly as "servant").

That is the complete list. The targeted automated and manual sweeps for every other bug class specified in scope came back **clean**:
- Bare-emoji answers/options: **0 found** (in fact the entire file contains no emoji at all — `count_emoji_or_image`, `target_count`, `target_word` columns are unused throughout, as expected for a CRE file).
- CSV comma-shift: **0 found** — every row parsed to exactly 19 fields; list-style MC options that would normally need a comma (e.g. "A nation, a land, and blessing for all peoples") are consistently written *without* internal commas (em dashes or bare juxtaposition instead), which looks like a deliberate, lesson-learned stylistic choice to make the format comma-shift-proof.
- Duplicate/identical multiple-choice options: **0 found** across all 468 MC rows.
- Duplicate matching-pair values (same side): **0 found** across all 78 matching rows.
- Missing possessive apostrophes (the "Gods House" bug class): **0 found** — checked via multiple regex passes for one-word run-ons (`Gods`, `Jesuss`, `Davids`, etc.) and for space-separated verb-vs-possessive confusions; every instance found was a correctly-spelled verb form ("God promise...", "Christ loved...", "God love"), not a missing apostrophe.
- `correct_answer` index validity: all 468 MC rows have an index in {1,2,3,4} that points at a non-empty option.
- Other common misspellings (recieve/beleive/seperate/etc.): **0 found**.

## 3. Design / consistency observations

- **Structure is airtight and intentional.** 78 missions, each exactly 8 questions (5 standalone MC + 1 MC that closes the mission + 1 fill-in-blank + 1 matching), one lesson title per mission, filenames consistently `g3c_q<N>_m<M>.{webp,mp3}`. This is a very well-engineered template.
- **Deliberate comma-avoidance in option text.** List-style answers that would naturally take commas ("a nation, a land, and blessing," "forgave sins, healed legs, gave food," "teaching, preaching, healing") are consistently written without commas. Given the known comma-shift bug class in this codebase's CRE content, this reads as a successful, hard-won design fix rather than an accident — worth preserving as a house style going forward.
- **Chronological scaffolding is excellent.** The 78 lessons trace one continuous Bible narrative arc — Creation → Fall → Patriarchs → Exodus → Conquest → Judges → Kings → Prophets → Exile/Return → John the Baptist → Christ's life, death, resurrection, ascension → Pentecost → early Church → Pauline ethics — then pivots into application lessons (family, church, giving, work, justice, care for the needy, forgiveness) before closing with review, exam-prep, and graduation missions. No two teaching missions cover near-duplicate ground; the "Term 1 Celebration," "Term 2 Celebration," "Big Story Review," "Review: Bible Themes," "Review: Memory Verses," "Review: Christian Living," and "Year Review Grand Quiz" missions are explicitly spaced-repetition review by design, not accidental repeats — this is good pedagogy, not a bug.
- **Grade-appropriate vocabulary is mostly well-calibrated** ("steward," "providence," "covenant," "reconciliation," "vocation," "hesed/loyal love") given this is explicitly billed in-app as "the assessment year — deeper and ready" (row 1). One word choice is worth a second look: row 323 (mission 41, Esther) asks "Who plotted **genocide**?" The fact is accurate to Haman's plan (Esther 3:13), but "genocide" is a heavy, specifically modern/political term with strong regional resonance in East Africa (1994 Rwanda) that may be more loaded than needed for an 8–9-year-old RE class; a phrase like "plotted to destroy the Jewish people" would convey the same fact without importing that association. This is a judgment call, not an error.
- **Kenyan CBC relevance:** the file leans on the CBC's own "assessment year" framing directly ("Welcome to Grade 3 CRE!" — "the assessment year," "Exam Readiness" mission, "Faith champion level three," graduation/"well done" framing) — this is a nice, genuinely Kenyan-classroom-relevant touch rather than generic Sunday-school content. There is no overtly Kenyan cultural/geographic content woven into the Bible-history lessons themselves (no Kiswahili, no local landmarks), but that matches the Grade 1 baseline and is consistent with a curriculum that is Bible-content-first.

## 4. Quality verdict

Grade 3 CRE is excellent and nearly matches the Grade 1 benchmark described as "nearly flawless." Across all 624 rows — every multiple-choice question, every fill-in-blank, every matching set — the file is structurally perfect (zero comma-shift, zero column mismatches, zero missing assets), mechanically sound (zero duplicate MC options, zero duplicate matching values, zero bare-emoji answers, zero missing apostrophes), and theologically careful: sensitive material (the Fall, Cain and Abel, the Flood's judgment, David's sin with Bathsheba — handled abstractly and without naming the sin explicitly, the crucifixion, Stephen's martyrdom) is consistently treated with real pedagogical restraint, emphasizing meaning and hope over graphic detail, appropriate for 8–9-year-olds. I found only two genuine defects in the whole file: a single typo ("mergy" for "mercy" in a Jonah matching question) and one fill-in-blank (the graduation mission's "Well done good and faithful ___") where the designated correct answer ("champion") contradicts the actual Bible verse the prompt is quoting verbatim ("servant") — a subtle but real theological-accuracy slip that a sharp Grade 3 student who knows Matthew 25:23 would be marked wrong for answering correctly. Both are trivial, isolated, one-line fixes. This book is ready for children with those two corrections.
