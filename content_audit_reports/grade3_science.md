# Grade 3 Science — Full Content Audit

**File audited:** `movie docs plus csvs/grade 3 science csv questions v3.csv`
**Audit date:** 2026-12-22
**Method:** Parsed with PHP's real `fgetcsv()` (never naive shell comma-splitting). Every `multiple_choice`/`fill_in_blank` row's `correct_answer` index was resolved against its `option_1..4` text so the actual answer could be read, not just the index. The full file was dumped to a structured, per-question view and read start to finish, question by question, no sampling — cross-checked by independent programmatic scans (duplicate options, duplicate matching values, bare-emoji answers, bad answer indices, duplicate prompts) run against every one of the 624 rows, plus direct manual re-verification of every flagged row against the raw CSV.

---

## 1. Coverage Confirmation

- **Total data rows: 624** (625 lines = 1 header + 624 data rows). All 624 parsed cleanly with `fgetcsv()`.
- **Column-count mismatches: 0.** Every row has exactly the 19 expected columns — no CSV comma-shift corruption anywhere in the file.
- **Blank/malformed rows: 0.**
- **Lessons (missions): 78 distinct `lesson_title` values**, each with exactly 8 questions (6 `multiple_choice` + 1 `fill_in_blank` + 1 `matching`) = 78 × 8 = 624. Uniform structure throughout, mission 1 ("Welcome to Grade 3 Science!") through mission 78 ("Graduation: Scientist Level 3!").
- **Question-type breakdown:** `multiple_choice` = 468, `fill_in_blank` = 78, `matching` = 78. There are **zero `count_and_tap` rows** in this file — the `count_emoji_or_image`/`target_count`/`target_word` columns are present in the header but unused (0 non-empty values) across all 624 rows. `fill_in_blank` rows in this file are mechanically implemented as a 4-option pick (using `option_1..4` + `correct_answer`), not a literal typed blank — `target_word` is simply never populated.
- **Asset check:** all 624 `prompt_image` filenames (e.g. `g3s_q1_m1.webp`) and all 624 `prompt_audio` filenames (e.g. `g3s_q1_m1.mp3`) exist in the sibling `images/` and `audio/` folders. 0 missing images, 0 missing audio. Both folders contain exactly 624 `g3s_`-prefixed files, an exact 1:1 match with the CSV — this confirms the file is genuinely the one in sync with real assets.
- **Structural scans across all 624 rows:** 0 rows with a duplicated multiple-choice option, 0 matching rows with a duplicated left- or right-side value, 0 bare-emoji-only answers (the file contains **no emoji at all** — every option is descriptive text, so category (a) cannot occur in this file by construction), 0 invalid/out-of-range `correct_answer` indices.

**Parse issues found: none.**

---

## 2. Concrete Bugs Found

Three minor, non-blocking content issues were found — none break answerability or make a question unsolvable, but each is worth a wording fix:

### Bug 1 — Merged/letter-spaced HIV question in the Term-end review
- **Row:** `[L506]`, lesson **"Review: Health and Safety"** (mission 64)
- **Prompt:** `H I V spreads through?`
- **Options:** 1) `Blood — not hugging` (correct) 2) `Hugging` 3) `Sharing meals` 4) `Playing together`
- **What's wrong:** The acronym is rendered letter-spaced ("H I V") instead of "HIV" — reads like a typo, and is inconsistent with the original teaching lesson ("HIV and AIDS Awareness", mission 20, e.g. `[L156]` "How does HIV spread?") which writes "HIV" normally. The correct option also crams two separate facts into one string ("Blood" + "not hugging"), which is messier than the original lesson's clean, single-fact options (`[L156]`: "Through blood and unsafe contact").
- **Suggested fix:** Change the prompt to `HIV spreads through?` and the correct option to simply `Blood` (or `Blood and unsafe contact`) — the three distractors (Hugging/Sharing meals/Playing together) already carry the "not spread by casual contact" teaching point on their own.

### Bug 2 — Wangari Maathai mislabeled a "Nobel scientist"
- **Row:** `[L614]`, lesson **"Year Review Grand Quiz"** (mission 77)
- **Prompt:** `Kenya's Nobel scientist?` → correct answer "Wangari Maathai"
- **What's wrong:** Wangari Maathai won the **Nobel Peace Prize** (2004) for environmental conservation and democracy activism — there is no Nobel Prize category for her field of work, and "Nobel scientist" implies a science-category Nobel (physics/chemistry/medicine) that doesn't exist for her. She does hold a real science credential (PhD in veterinary anatomy), so calling her a scientist is fine, but "Nobel scientist" blurs a fact that the same file gets right elsewhere: `[L458]` "Which Kenyan won the **Nobel Peace Prize** for conservation?" and `[L574]` "Wangari Maathai won what?" → "The Nobel Prize" (no science claim attached).
- **Suggested fix:** Reword to `Kenya's Nobel Peace Prize winner?` or `Kenya's conservation Nobel laureate?` to match the accurate framing already used at `[L458]`/`[L574]`.

### Bug 3 — Moon's orbital period conflated with its phase cycle
- **Row:** `[L387]`, lesson **"The Moon and Its Phases"** (mission 49)
- **Prompt:** `How long does the moon take to orbit Earth?` → correct answer "About twenty-nine days"
- **What's wrong:** The moon's actual orbital period around Earth (sidereal month) is about **27.3 days**. "About 29.5 days" is the **synodic month** — the time between identical moon phases (e.g. full moon to full moon) — which is longer because Earth has also moved along its own orbit in that time. As literally worded ("orbit Earth"), the scientifically precise answer is ~27 days, not ~29. This is a very commonly made simplification in children's science materials worldwide, so it's a minor accuracy nuance rather than a serious error.
- **Suggested fix (optional/low priority):** Either change the correct answer to "about 27 days," or reword the prompt to ask about the phase cycle specifically ("How long from one full moon to the next?"), which would make "about 29 days" the precisely correct answer.

No other scientific inaccuracies, duplicate/unsolvable mechanics, corruption, or missing assets were found anywhere else across the 624 rows.

---

## 3. Design / Consistency Observations (not bugs)

- **Spiral-review repetition is intentional and benign.** 11 exact prompt strings repeat across different lessons (e.g. "Which organ pumps blood?", "What do kidneys do?", "What are you?"). Every single one pairs a teaching lesson with a later, explicitly-named review/quiz/celebration lesson ("Assessment Challenge!", "Term 1/2 Celebration!", "Review: Human Body" etc., "Quiz Round One/Two", "Year Review Grand Quiz"). In every case the correct fact stays consistent between occurrences (verified programmatically) — only the distractor wording changes. This is deliberate spaced-repetition curriculum design, not accidental duplication.
- **"Deep/Deeper" lesson names are not duplicates.** Lessons like "States of Matter Deep," "The Water Cycle Deep," and "Sound Deeper" sound like they might repeat an earlier "base" lesson, but no plain-named counterpart ("States of Matter," "Water Cycle," "Sound") exists anywhere in this file's 78 lessons — confirmed against the complete lesson list. These are simply each lesson's own title styling, not a repeat of other content.
- **Inconsistent "!" list-separator style.** Many multi-word options/prompts use "!" instead of commas to separate list items for narrator pacing (e.g. `"Observe! investigate! record! explain!"`, `"Boil! filter! chlorinate!"`, `"H I V"`-style spacing elsewhere), while other similar lists use no separator at all (e.g. `"Lab coat microscope beakers journal"` at `[L6]`, `"Soil air sugar"` at `[L19]`). Never ambiguous or incorrect, but a tightened, single convention would read more polished on a future pass.
- **"Solutions" lesson (mission 32, `[L242]`–`[L249]`) uses true chemistry vocabulary** — solute, solvent, saturation — which is scientifically accurate but sits at the upper edge of typical Grade 3 (8–9 yo) depth. A judgment call for curriculum reviewers, not an error.
- **One poetic metaphor may need teacher framing:** `[L271]` "Air is the invisible ___ (ocean)" is scientifically harmless but could read as puzzling to an 8-year-old without a teacher unpacking the metaphor.
- **"Famous Experiments" lesson (mission 69) leans on foreign historical figures** — Newton's apple and Benjamin Franklin's (unnamed) kite-in-a-storm experiment — rather than local ones. Scientifically fine (and factually framed correctly: "proved electricity exists in lightning"), but it's the one lesson where the balance tips toward Western science history instead of Kenyan context; this is offset by Wangari Maathai being the file's clear, recurring local science hero (appearing in at least 5 separate missions: "Famous Scientists," "Conserving Our Environment," "Quiz Round Two," "Year Review Grand Quiz," and others).
- **Strong Kenyan cultural grounding overall:** tilapia, maize, mango, hibiscus, camel desert adaptation, malaria/cholera as the featured locally-relevant diseases, treated bed nets, left-hand-traffic road safety, market/farm/clinic/weather-station community-science examples, and Wangari Maathai as the centerpiece conservation hero. This is well balanced against the handful of universal figures (Newton, Pasteur, Curie) a CBC curriculum would still be expected to cover.
- **Sensitive topics handled with care.** The "HIV and AIDS Awareness" and "Drugs and Your Body" lessons pair correct facts with explicit anti-stigma, values-forward messaging ("Care not fear," "With love and respect," "Children with HIV can learn and play like everyone"). Age-appropriate and well executed, aside from Bug 1 above.
- **Asset pipeline is fully in sync:** 624 CSV rows ↔ 624 images ↔ 624 audio files, an exact 1:1 match, zero missing files.

---

## 4. Overall Quality Verdict

Grade 3 Science is in excellent shape and very close to the "zero bugs" bar set by Grade 1 Science. Across all 624 questions spanning 78 missions — living things, human body systems, matter and its changes, physical science (light, sound, heat, forces, simple machines, magnetism, electricity), earth and space, and environmental/community science — the file is structurally perfect: no CSV corruption, no duplicate or mechanically-broken multiple-choice options or matching pairs, no bare-emoji answers, and a flawless 1:1 asset match. Content-wise, only three minor wording/precision issues surfaced out of 624 rows — a merged/letter-spaced HIV question, Wangari Maathai's Nobel Peace Prize being loosely called a "Nobel scientist" award, and a common children's-science simplification about the moon's 27- vs 29-day cycle — none of which would functionally mislead or confuse an 8–9 year old, and none of which affect the graded answer's correctness. The book is consistently age-appropriate, handles sensitive health topics with care, and is strongly grounded in Kenyan context while still covering the universal science figures a CBC curriculum expects. Recommended action: apply the three small wording fixes above; otherwise this book is ready to ship.
