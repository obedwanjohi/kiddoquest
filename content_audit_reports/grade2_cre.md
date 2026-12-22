# Grade 2 CRE Content Audit
**File audited:** `movie docs plus csvs/grade 2 cre csv questions v3.csv`
**Audit date:** 2026-12-22
**Method:** Full read-only pass, every row parsed with a throwaway PHP `fgetcsv()` script (no shell comma-splitting), dumped to a readable per-question transcript, and read start to finish, question by question, as a Grade 2 CRE teacher/parent would. No edits made to the CSV.

---

## 1. Coverage Confirmation

- Header has 19 columns, matching the documented schema exactly.
- Parsed with real `fgetcsv()`: **624 data rows**, 0 column-count mismatches (every row parsed to exactly 19 fields — no comma-shift anywhere in the file).
- Breakdown: 468 `multiple_choice` + 78 `fill_in_blank` + 78 `matching` = 624 rows, organized into **78 lessons/missions**, 8 questions each (5 MC + 1 fill-in-blank + 1 matching + 1 closing MC). Mission numbers embedded in `prompt_image`/`prompt_audio` filenames (`_m1` through `_m78`) run contiguously 1–78 with no gaps, no out-of-order repeats, and no stray lesson_title re-appearances later in the file.
- Spot-checked asset existence: `images/g2c_q1_m1.webp`, `images/g2c_q6_m78.webp`, `images/g2c_q7_m50.webp`, and matching `.mp3` files in `audio/` all found. `images/` holds 11,881 files, `audio/` holds 9,188 — consistent with this being the live, asset-backed CSV as stated.
- Every row was read in full (all 624), not sampled. No parse failures, no truncated rows, no encoding corruption observed.

## 2. Concrete Bugs Found

### Bug 1 — Theological/content error: wrong word keyed as "correct" in a famous memory verse
**Row #622** (Mission 78, lesson "Graduation: Faith Champions Level 2!", `fill_in_blank`)
- Prompt: `Well done good and faithful ___`
- Options: `option_1="servant man"`, `option_2="child"`, `option_3="student"`, `option_4="worker"`
- `correct_answer=2` → marks **"child"** as correct.

This is the closing line of the Parable of the Talents (Matthew 25:21/23), "Well done, good and faithful **servant**." The CSV instead keys the answer to "child," which is not the Bible verse being quoted and will teach children the wrong word for a verse the app itself is presenting as memorable scripture. Additionally, `option_1` is garbled as "servant man" instead of the plain word "servant" — it reads like a word-leak from generation (perhaps "servant" + "man" merged) and should have been the correct, isolated word "servant."

**Suggested fix:** Set `option_1` to "servant", move the correct index to 1 (or reorder so "servant" sits in whichever slot the pipeline expects as correct), and drop "child" entirely (or keep it only as a plausible-but-wrong distractor, not the answer).

This was the **only outright bug** of the classes the brief asked me to hunt for (bare-emoji answers, comma-shift corruption, duplicate options, duplicate matching values, missing apostrophes). I ran targeted automated passes in addition to the full manual read to make sure nothing in those categories was missed, and all came back clean:
- **Bare-emoji answers:** 0 emoji characters found anywhere in any `correct_answer`/`option_1-4`/`pair_*` field in the whole file — this CSV is text-only for answers (no emoji-based question mechanic is used in this book), so class (a) does not apply here.
- **CSV comma-shift:** 0 rows with a column-count mismatch; the file consistently spells out numbers in prose ("five thousand," "three thousand") rather than using digit-with-comma notation, which sidesteps the exact trap that caused comma-shift elsewhere.
- **Duplicate multiple-choice options:** 0 rows where any two non-empty options (including the correct answer) have the identical value, across all 468 MC rows.
- **Duplicate matching values:** 0 `matching` rows (of 78) where a value is repeated on the left side or the right side.
- **Missing possessive apostrophes:** 0 instances of "Gods" (without apostrophe) or similar; possessives are correctly rendered throughout ("God's gardeners," "God's signature," "Jesus' body," "Jesus' first miracle," etc.).
- **Fill-in-blank answer-key consistency:** every one of the 78 `fill_in_blank` rows uses `correct_answer=2` with no exceptions — confirms row #622 is a genuine content mistake, not a structural/parsing artifact.

## 3. Design / Consistency Observations (not bugs, but worth a look)

- **Distractor options padded with an awkward trailing qualifier.** A recurring stylistic tic places words like "only," "briefly only," or "by none" onto a wrong-answer option, apparently to make it read as clearly incorrect. Examples: "gifts only" (#158, The Golden Calf), "soon only at night" (#502, Jesus Ascends), "forgotten by none" (#486, Jesus Forgives Peter), "slowed briefly only" (#542, Paul's Journeys), "leaves only" (#598, My Faith Grows). None of these are ever the correct answer and none create ambiguity, but the phrasing is slightly unnatural/awkward English for a Grade 2 reader and could be smoothed in a future content pass.
- **Parenthetical "hint" text leaking into options**, e.g. #221 "The Holy Spirit (through Elizabeth's greeting)" and #555 "Self-control (among the nine)." These read like a generator's internal note rather than a clean answer choice. Minor polish opportunity, not incorrect.
- **Minor theological nuance** in #221 (Mary's Song mission): the prompt asks "Who filled Mary as she sang?" with the keyed answer "The Holy Spirit (through Elizabeth's greeting)." Luke 1:41 actually states Elizabeth was filled with the Holy Spirit at that moment; the text doesn't explicitly say the Spirit filled Mary at the same instant (though she is traditionally understood as Spirit-filled throughout). This is a soft interpretive stretch rather than an error, but a more precise phrasing (e.g., "Whose greeting was filled with the Holy Spirit?") would be tighter.
- **Intentional recap/review repetition, not a defect.** Missions 26 ("Term 1 CRE Celebration!"), 51/52 ("Assessment Challenge!"/"Term 2 CRE Celebration!"), 73–74 ("Review: Heroes of Faith"/"Review: Jesus' Teachings"), and 77 ("Year Review Grand Quiz") deliberately re-ask about earlier heroes and teachings (Abraham, Joseph, Deborah, Gideon, the Beatitudes, etc.) as spaced-repetition review/assessment content. The matching pairs in mission 26 and mission 73 are near-identical ("Abraham↔trust," "Joseph↔forgive(ness)," "Deborah↔wisdom"). This looks purposeful — these are explicitly named review/celebration/quiz missions, not regular teaching missions quietly repeating themselves — so it does not match the "near-duplicate lesson masquerading as new content" defect class seen elsewhere. Flagging only so a curriculum lead can confirm the repetition is intended pedagogy rather than oversight.
- **Vocabulary level**: a few words (e.g., "indignant," "hallowed," "righteousness") are genuinely advanced for a 7–8-year-old, but each is directly tied to teaching the word's meaning in context (e.g., #394 explicitly asks "What does hallowed mean?" with the answer "Holy — honored"), so this reads as intentional vocabulary-building rather than an age-inappropriateness problem.
- **Sensitive content handled well.** Potentially scary material is consistently softened for the age group: the Passover question omits the death of the firstborn and focuses on "passed over... freedom"; the plagues are reduced to "frogs, flies and red river" rather than graphic detail; Gethsemane's "drops of blood" line is answered with "His sweat" rather than depicting visible blood; Good Friday covers the cross, "Father forgive them," and "It is finished" without gore; Isaac's near-sacrifice stays focused on trust/rescue rather than threat. This is good editorial judgment for the target age and should be preserved in any future edits.

## 4. Overall Quality Verdict

This is, by a wide margin, the cleanest file I've seen in this curriculum's audit series. Across all 624 rows — 78 full lessons spanning Creation through the early Church, Term 1 through graduation — there is exactly one real content bug (the "servant"/"child" mismatch in the final Graduation lesson), and none of the systemic defect classes that have plagued sibling books (bare-emoji answers, comma-shift corruption, duplicate MC options, duplicate matching values, missing apostrophes) appear anywhere in this file. Biblical content is theologically sound virtually throughout, consistently age-softened where the source material is intense (plagues, crucifixion, Isaac's binding), and the one near-duplicate content pattern found is a deliberately labeled review/assessment mission rather than an accidental repeat. A Kenyan Grade-2 teacher or parent could hand this file to a child as-is with only a single one-line fix needed (the Graduation servant/child line) before full confidence in the set.
