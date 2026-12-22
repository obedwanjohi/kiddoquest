# Content Audit: Grade 2 Science (v3)

**File audited:** `movie docs plus csvs/grade 2 science csv questions v3.csv`
**Auditor stance:** Kenyan Grade 2 (age 7–8) classroom teacher / parent review
**Date:** 2026-12-22

---

## 1. Coverage Confirmation

- **Total rows read: 624 of 624 data rows (100%), plus the 19-column header.** Every row was read in full, start to finish, in sequence — not sampled.
- **Parse method:** PHP's real `fgetcsv()` (not shell/awk splitting), per the task's required method. A throwaway verification script (`scratchpad/dump_csv.php`, `flag_csv.php`, `check_assets.php`) was used and deleted from the repo-adjacent concern — all scratch files live only in the session scratchpad, nothing was written to the repo.
- **Structural integrity:**
  - All 624 rows parsed to exactly 19 columns — **zero column-count mismatches** (no comma-shift corruption anywhere in this file).
  - 78 unique `lesson_title` values, each appearing **exactly 8 times** (624 = 78 × 8) — confirms the stated "~78 missions" structure with no merged/split/missing missions.
  - Question-type mix per mission is uniform: 6× `multiple_choice`, 1× `fill_in_blank`, 1× `matching` (468 + 78 + 78 = 624). No `count_and_tap` rows exist in this file.
  - **Asset check:** every one of the 624 `prompt_image` and `prompt_audio` filenames was confirmed to exist on disk in the sibling `images/` and `audio/` folders (0 missing files out of 1,248 references checked). This reconfirms the task's premise that this is the correct, asset-matched file.
  - `correct_answer` is a valid 1-based index into a non-empty `option_N` for all 624 applicable rows (multiple_choice/fill_in_blank) — 0 invalid/out-of-range indices.

## 2. Concrete Bugs Found

**None of the defect classes the task asked me to specifically hunt for (a–d) were found anywhere in this file:**

- **(a) Bare-emoji answers:** 0 instances. Every `option_1`–`option_4` and every `correct_answer`-indexed value across all 624 rows is a full descriptive text phrase (checked programmatically for any option lacking letters, then manually confirmed the only matches were legitimate numeric answers to "how many" questions — e.g. Row 65 "How many legs do all insects have?" → `6`, Row 229 "How many main seasons did we learn?" → `3`. These are correct literal numeric answers, not bare pictures, so they are not defects).
- **(b) CSV comma-shift:** 0 instances — verified with real `fgetcsv()` parsing across all 624 rows, no column drift.
- **(c) Duplicate/identical multiple-choice options:** 0 instances — every multiple_choice and fill_in_blank row has 4 distinct option strings.
- **(d) Matching-question duplicate values:** 0 instances — every one of the 78 `matching` rows has 3 distinct left values and 3 distinct right values. No mechanically unsolvable matching question exists in this file.

**One minor data-quality nit found (not a functional bug, flagged for polish):**

- **Row 95**, lesson "Life Cycle of a Frog" (mission 12), `matching` question "Match the frog stages!" uses pair labels `Stage one => eggs | Stage two => tadpole | Stage four => adult frog` — it skips "Stage three" (the froglet stage, which is correctly covered in the adjacent multiple_choice Row 91). Compare to the structurally identical **Row 111** ("Life Cycle of a Chicken," mission 14), which correctly uses `Stage one / Stage two / Stage three`. A child who has just learned there are 4 stages (egg→tadpole→froglet→frog) may be confused seeing "Stage four" appear with no "Stage three" ever shown in this matching question.
  - **Suggested fix:** relabel Row 95's third pair to "Stage three => adult frog" (dropping the numbered scheme down to 3 stages shown, consistent with the chicken lesson), or simply replace numbered labels with stage names ("Tadpole stage," "Froglet stage," "Adult stage") to sidestep the numbering gap entirely.

No other instances of this pattern were found (checked every "Stage ___" occurrence in the file; only these two rows use it).

## 3. Design / Consistency Observations

- **Structure is highly uniform and well-engineered:** every one of the 78 missions follows the identical 8-question shape (5× plain MC, 1 "which is NOT/odd one out" style MC, 1 fill_in_blank, 1 matching), which should make the question-rendering code path very predictable and low-risk.
- **Deliberate, well-labeled spaced repetition — not duplicate content (defect class "e"):** Missions 26 ("Term 1 Science Celebration!"), 51 ("Assessment Challenge!"), 52 ("Term 2 Science Celebration!"), 73–75 ("Review: Living Things / Weather and Matter / Environment"), 77 ("Year Review Grand Quiz"), and 78 ("Graduation: Scientist Level 2!") intentionally re-ask earlier facts (frog life cycle, magnet poles, friction, insect legs, etc.). This is clearly signposted by the lesson titles themselves (Review/Celebration/Quiz/Assessment), is good pedagogy (retrieval practice before term/year transitions), and is not the silent, unlabeled near-duplication defect that was flagged as a problem in a sibling book. No non-review mission repeats another non-review mission's content.
- **Vocabulary scaffolding is consistent:** technical terms introduced for the first time (metamorphosis, chrysalis, evaporation/condensation/precipitation, igneous/sedimentary, friction, irreversible, conservation) are always paired within the same mission with a plain-language MC question stating the concept in kid words before/after the vocabulary question appears. This is good instructional design for CBC Grade 2.
- **Local/cultural grounding is strong and consistent throughout:** sukuma wiki, ugali, ostrich, hadada ibis, weaver bird, jiko (charcoal stove), boreholes/rain tanks/rivers as water sources, Kenya's county system (devolution) for "Our County's Features," ivory/poaching/KWS-style wildlife ranger content, and market/farm/clinic "science in everyday Kenyan life" missions (68–70). This is a clear strength relative to generic/foreign-reference content flagged elsewhere in the curriculum.
- **Minor simplification worth knowing about (not an error):** "Seasons in Kenya" (mission 29) teaches 3 seasons — hot/dry, wet/rainy, cool/cloudy. Kenya's actual climate has two distinct rain periods (long rains and short rains) separated by dry spells, which this collapses into one "wet rainy season." This is a standard, defensible simplification for 7–8-year-olds and is internally consistent throughout the file (the matching row 231 and later review rows all use the same 3-season model), so it is not flagged as a factual error — just worth a teacher's awareness that it's a simplified model, not the full meteorological picture.
- A few capstone/review questions use moderately abstract phrasing for the age group (e.g. Row 548 "What is farming? → Applied science"; Row 117 "Each body is a… → Survival kit"; Row 120 "Bodies match what? → Lifestyles"). None are factually wrong or unanswerable — the surrounding concrete questions in the same mission supply the needed context — but the audio narration/teacher framing should make sure these more conceptual closing questions land with the age group.

## 4. Overall Quality Verdict

Grade 2 Science v3 is in excellent shape and is ready for classroom/child use as-is. Across all 624 questions spanning 78 missions, I found **zero** of the high-risk defect classes that have recurred elsewhere in this curriculum pipeline (no CSV comma-shift corruption, no duplicate multiple-choice options, no duplicate matching values, no bare-emoji "answers" standing in for a required word, no silent unlabeled content repetition, and no missing image/audio assets). Scientifically, the content is accurate from plant/animal biology through human body systems, weather and the water cycle, states of matter, simple forces/magnetism/light/sound/heat physics, to environment and conservation — appropriately simplified for age 7–8 without introducing misconceptions. It is also unusually well localized to a Kenyan CBC classroom (local foods, animals, infrastructure, and civic structures throughout) and uses consistent, age-appropriate scaffolding to introduce new vocabulary. The single issue worth a polish pass is the Row 95 "Stage one/two/four" numbering gap in the frog life-cycle matching question — a cosmetic inconsistency, not a factual or mechanical error. This file can be trusted as the clean, final version for this book.
