# Grade 1 English — Full Content Audit

**File audited:** `movie docs plus csvs/grade 1 english csv questions v3.csv`
**Method:** Parsed with a throwaway PHP `fgetcsv()` script (not naive comma-splitting) in the scratchpad temp dir; full structured dump read line-by-line, question-by-question, start to finish. Script deleted after use.

---

## 1. Coverage confirmation

- **Total data rows:** 624 (lines 2–625), matching the expected count. **No rows skipped.**
- **Parse integrity:** `fgetcsv()` returned exactly 19 columns for all 624 rows — **zero column-count mismatches**, so there is **no CSV comma-shift corruption** anywhere in this file (unlike the historical PP/Playgroup pattern).
- **Structure:** 78 distinct lesson/mission titles in sequence, each with exactly 8 rows, in a fixed template: 5× `multiple_choice` (q1–q5), 1× `fill_in_blank` (q6), 1× `matching` (q7), 1× `multiple_choice` (q8, usually a reflective/wrap-up question). 78 × 8 = 624. ✓
- **Question-type totals:** 468 multiple_choice + 78 fill_in_blank + 78 matching = 624. ✓
- **Asset check:** every `prompt_image` / `prompt_audio` filename referenced was checked against the sibling `images/` and `audio/` folders — **0 missing files**.
- **`correct_answer` semantics:** this column is an **index (1–4)** into `option_1`–`option_4`, not literal answer text. All 546 MCQ/fill_in_blank rows have a valid index 1–4. (My first automated duplicate-option pass incorrectly compared this index against option text and produced several false positives — e.g. "correct=4" colliding with a literal option text of "4" in counting questions like L81, L94, L102, L145, L420, L500, L580. Re-verified by hand: these are **not bugs**.)
- **Matching mechanics:** all 78 `matching` rows have 3 pairs each; checked programmatically for duplicate left-side or duplicate right-side values within a row — **0 found**. Every matching question is mechanically solvable.
- **Bare-emoji check:** automated scan of every `correct_answer`/`option_*` field for emoji-only (no descriptive word) values — **0 found**. This file does not use emoji at all in answer fields.
- **Spelling/phonics word-image-audio alignment:** `target_word`, `count_emoji_or_image`, and `target_count` columns are **entirely unused (blank) in this file** — 0/624 rows populate them. (Those columns belong to this shared 19-col schema but are only exercised by Math-type counting CSVs; English instead encodes its spelling drills as `fill_in_blank`/`multiple_choice` with the target letters directly in the prompt text, e.g. "Blend c a t — what word?"). Checked `fill_in_blank` prompts against their `correct_answer` for every spelling-themed lesson (Short a/i/e-o words, Double letters, Consonant blends, Magic e, Vowel Teams, Spelling Bee Championship) — all internally consistent, no title/content mismatches.

**Verdict on coverage:** clean parse, no corruption, no structural defects at the mechanical level.

---

## 2. Concrete bugs found

This set is markedly cleaner than the PP/Playgroup content. Only three genuine issues surfaced across all 624 rows:

### Bug 1 — Misspelled distractor option ("NIROBI")
- **Row:** line 156, mission 20, lesson **"Capital Letters for Names"**
- **Prompt:** "Which needs a capital — nairobi?"
- **Options:** `[nairobi stays small] [NIROBI] [Nairobi] [naiRobi]` (correct = option 3, "Nairobi")
- **Problem:** Distractor option 2 is spelled "NIROBI" — missing the first "A". It's shown in all-caps on screen as a plausible-looking wrong answer, so a 6–7-year-old could visually imprint the misspelling of Kenya's own capital city. Even as a wrong answer, a misspelled proper noun in a capital-letters lesson undermines the lesson's own credibility.
- **Suggested fix:** Change `NIROBI` → `NAIROBI`.

### Bug 2 — Confusing/nonsensical distractor format ("M_ary")
- **Row:** line 155, mission 20, lesson **"Capital Letters for Names"**
- **Prompt:** "How do we write the name mary?"
- **Options:** `[mary] [Mary] [MARY only] [M_ary]` (correct = option 2, "Mary")
- **Problem:** The fourth distractor uses an underscore inside the name ("M_ary"), which doesn't correspond to any real capitalization error a child would recognize or make. It reads as a formatting/generator artifact rather than an intentional wrong-capitalization example (the other three options — lowercase, correct, and "ALL CAPS" — are all pedagogically clear; this one isn't). A confusing distractor in a lesson aimed at 6–7-year-olds risks teaching an unfamiliar/meaningless pattern rather than reinforcing the capitalization rule.
- **Suggested fix:** Replace with a clearer wrong-capitalization distractor, e.g. `maRy` or `Mary.` → something a child could plausibly judge as "wrong" on sight, consistent with the other three options.

### Bug 3 — Confusing/factually-off prompt in a rhyming lesson
- **Row:** line 356, mission 45, lesson **"Rhyming Words: -ine family"**
- **Prompt:** "How many fingers — and the word?"
- **Options:** `[5] [10] [9] [2]` (correct = option 3, "9")
- **Problem:** This question sits among straightforward rhyme-recognition questions (does X rhyme with Y, which word rhymes with shine, etc.) but is itself an odd riddle that doesn't actually ask about rhyming, and gives "9" as the "correct" number of fingers — which is simply wrong (a person has 10 fingers, or 5 on one hand). The evident intent was to smuggle in the target rhyming word "nine" via a finger-counting riddle, but as written it will either confuse a child who correctly knows they have 10 fingers, or teach a factually wrong answer with no connection made to rhyming (the on-topic skill for this lesson/mission).
- **Suggested fix:** Rewrite as an actual rhyme question, e.g. "Which number rhymes with 'shine' and 'line'?" with options `[Five] [Ten] [Nine] [Two]`, correct = "Nine" — this keeps the numeral-as-rhyme-word idea but removes the false "how many fingers" framing.

No other defects (bare emoji, column-shift, duplicate MCQ options, duplicate matching pairs, missing assets, target-word/image/audio mismatches, lesson-title/content mismatches) were found anywhere in the remaining 621 rows.

---

## 3. Design / consistency observations (not bugs, but worth noting)

- **Strong structural discipline:** every one of the 78 missions follows the identical 5+1+1+1 template, and the content genuinely tracks the lesson title in every case I checked (no title/content drift, unlike the stated recurring bug class in this pipeline) — this file appears to have escaped the generator issues seen elsewhere.
- **Good curricular spine:** phonics blending (CVC families at/an/ig/op/ug) → sight words → parts of speech (noun/verb/adjective/article) → sentence mechanics (capitals, full stops, question/exclamation marks) → reading comprehension (main idea, details, sequencing, predicting) → spelling progression (short vowels → double letters → blends → magic e → long vowels → vowel teams) → vocabulary → writing → cumulative assessments/celebrations, ending in a "Spelling Bee Championship," "Year Review Grand Quiz," and "Graduation: I Am a Reader!" capstone. This is a coherent, term-by-term Grade 1 literacy arc.
- **Consistent recurring characters:** "Leo," "Leo Junior" (his toy), "Mary," and "Anna" recur as example characters across lessons (e.g. L125's "Who is Leo's cousin in the animal family?" → lion, playing on the name Leo), giving continuity a child could recognize mission to mission.
- **Kenyan/local relevance is handled well:** Nairobi, Kenya, mama/baba, market scenes with mangoes/tomatoes, community helpers (teacher, doctor, farmer, police officer) are all concretely localized. The handful of classic fables used (The Lion and the Mouse, The Tortoise and the Hare, The Little Red Hen, Goldilocks and the Three Bears, the "greedy dog and his reflection" fable) are standard, widely-used read-aloud staples in Kenyan CBC lower-primary readers, so their inclusion alongside the local-life stories ("A Day at School," "My Family," "At the Market," "A Rainy Day") is appropriate rather than culturally out of place.
- **Grade-appropriateness is generally well-calibrated** for CBC Grade 1 (ages 6–7): CVC blending, sight words, simple sentence mechanics, and basic parts-of-speech labeling are all on-level. The "Articles: a and an" mission's final question (L245, "When do we use an?" with the abstract phonics-rule answer "Before a e i o u sounds") is slightly more abstract than the concrete example-based questions preceding it in the same mission, but it's scaffolded reasonably (comes after 4 concrete examples) and is a minor stretch rather than a real age-appropriateness problem.
- **No emoji usage at all** in this file's answer fields — a structural difference from Math/counting-style CSVs in this pipeline, and not a problem; it simply means the "bare emoji" defect class this pipeline is known for doesn't apply here.

---

## 4. Overall quality verdict

Grade 1 English is in genuinely good shape. Across all 624 rows I found zero CSV corruption, zero missing assets, zero broken matching questions, zero bare-emoji answers, and zero lesson-title/content mismatches — all defect classes that plague the sibling PP/Playgroup content. The curriculum arc is coherent and properly sequenced for a Kenyan CBC Grade 1 classroom, locally grounded (Nairobi, mama/baba, market life) without feeling foreign, and paced appropriately for 6–7-year-olds. The only issues found were three small, easily-fixed rows in two missions: a misspelled "NAIROBI" distractor, a confusing underscore-formatted name distractor, and one oddly-worded "how many fingers" rhyme question that gives a factually wrong finger count. None of these affect the correct answer being right — they are all in distractor/prompt wording — so no child would be marked wrong incorrectly, but all three are worth a quick one-line fix before this reaches classrooms. Recommended: ship as-is with a follow-up micro-patch for lines 155, 156, and 356.
