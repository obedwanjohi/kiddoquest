# PP2 Math Content Audit — First Half (sorted positions 1–70 of 140)

Scope: `database\csv_imports\pp2_math`, files sorted alphabetically, positions 1–70 (of 140 total). All ~70 files were read completely, row by row, by five parallel audit passes (14 files each), each cross-verifying suspected column/comma issues with a throwaway PHP `fgetcsv()` script against the real importer logic in `app/Services/QuestionBankCsvImporter.php`. Read-only audit — no CSVs were edited, no git commands were run.

Files covered (sorted order, positions 1–70):
1–10: `PP2-MATH-1.1.1` through `PP2-MATH-1.1.10` (Numbers 0–100 block)
11–20: `PP2-MATH-2.1.11` through `PP2-MATH-2.1.20` (Operations block)
21–25: `PP2-MATH-3.1.21` through `PP2-MATH-3.1.25` (Geometry block)
26–32: `PP2-MATH-4.1.26` through `PP2-MATH-4.1.32` (Measurement block)
33–35: `PP2-MATH-5.1.33` through `PP2-MATH-5.1.35` (Data Handling block)
36–70: `PP2-MATH-X.100` through `PP2-MATH-X.134` (X-series milestone/challenge lessons)

---

## 1. Coverage confirmation

All 70 files in scope were read in full (no sampling). Two distinct row-templates exist in this half:

- **Core/early files (positions 1–50, i.e. `1.1.x` through `X.114`)**: mostly 6–7 data rows per file (3 `multiple_choice` + 3 `sorting`, occasionally +1 `memory_match`/`spot_find`). All 19 CSV columns present and correctly aligned in every row checked (verified via `fgetcsv()`, not naive comma-splitting).
- **Later X-series milestone files (positions 51–70, i.e. `X.115` through `X.134`)**: a thinner 3-row template (1 `multiple_choice`/`complete_pattern` + 1 `speak_repeat` + 1 `matching`). All 19 columns present and aligned here too.

No file in this half had a structural column-count mismatch.

---

## 2. MATCHING-SHIFT BUG VERDICT — ⚠️ CRITICAL: the bug is **NOT** confined to the "second half" (files 71–140). It is present throughout positions 51–70 of this "first half."

This is the single most important finding of this audit and **overturns the working assumption** that files 1–70 were clean.

**Files that use the `sorting` question type (which the importer aliases to `matching`, confirmed at `QuestionBankCsvImporter.php` lines 121–124) are CLEAN** — positions 1–50, i.e. every file from `PP2-MATH-1.1.1` through `PP2-MATH-X.114`. In all of these, `target_count`/`target_word` are empty on every sorting/matching row, and `pair_1_left/right`…`pair_3_left/right` are fully and correctly populated. No shift, no data loss.

**Files that use the literal `matching` question type with the short 3-row "milestone" template — positions 51–70, i.e. every file from `PP2-MATH-X.115` through `PP2-MATH-X.134` (20 files) — ALL carry the exact same shift bug** described for the confirmed second half: the row's true **first** pair was written into `target_count`/`target_word` instead of `pair_1_left`/`pair_1_right`. Since the importer's `matching` branch never reads `target_count`/`target_word`, that first pair is **silently dropped from the live game** in every one of these 20 files, and what should be pair_2/pair_3 renders as pair_1/pair_2, with the real `pair_3` slot left empty.

This strongly suggests the bug's actual boundary is **template-based, not file-position-based**: wherever the CSV authoring used the short 3-row "matching" template (first seen inside the X-series starting at X.115), the bug is present, regardless of whether the file sits in the nominal "first half" or "second half."

### Full list of files in this half with the confirmed shift bug (20 files)

| File | Lost pair (in target_count → target_word) | Renders as pair_1 | Renders as pair_2 | Unsolvable (duplicate right values)? |
|---|---|---|---|---|
| `PP2-MATH-X.115_Spatial_Compass_Directions_115.csv` | `North 🧭` → `Top` | `South 🧭` → `Bottom` | `East 🌅` → `Right (Sunrise)` | No, but West never appears anywhere and North is lost entirely |
| `PP2-MATH-X.116_Data_Tally_Marks_Challenge_116.csv` | `IIII/ IIII/ IIII/ IIII/` → `20 Tally Marks` | `IIII/ IIII/ IIII/` → `15` | `IIII/ IIII/` → `10` | No, but the 20-tally pair is lost |
| `PP2-MATH-X.117_Word_Story_Subtraction_Sums_20_117.csv` | `19 - 9` → `10 Pencils ✏️` | `18` → `10` | `15` → `10` | **Yes** — both surviving right values are "10" |
| `PP2-MATH-X.118_Dinosaur_Skip_Counting_5s_118.csv` | `60 65` → `70` | `70` → `80` | `80` → `90` | No |
| `PP2-MATH-X.119_Pirate_Coins_Change_Math_119.csv` | `100 - 70 KSh` → `30 KSh` | `100` → `40` | `50` → `30` | No (but bare numbers lose the "- X KSh" context) |
| `PP2-MATH-X.120_PP2_Math_Super_Master_120.csv` | `Mission 120` → `Super Master` | `Numbers 0-100` → `Mastered` | `Operations to 20` → `Mastered` | **Yes** — pair_1 and pair_2 right values are both literally "Mastered" |
| `PP2-MATH-X.121_Dinosaur_Subtraction_Sums_to_20_121.csv` | `20 - 9` → `11` | `20` → `10` | `15` → `10` | **Yes** — both "10" |
| `PP2-MATH-X.122_Pirate_3D_Pyramid_Challenge_122.csv` | `Pyramid 🔺` → `Triangle Faces` | `Prism 📦` → `Rectangle Box` | `Sphere ⚽` → `Round Pearl` | No |
| `PP2-MATH-X.123_Space_Addition_3_Numbers_123.csv` | `4 + 4 + 4` → `12` | `5` → `15` | `6` → `18` | No |
| `PP2-MATH-X.124_Circus_Clock_Hours_Show_124.csv` | `4 OClock 🕓` → `4:00` | `5` → `5:00` | `6` → `6:00` | No |
| `PP2-MATH-X.125_Superhero_Even_Odd_Power_125.csv` | `20` → `Even` | `19` → `Odd` | `18` → `Even` | No |
| `PP2-MATH-X.126_Underwater_Capacity_Liters_Reef_126.csv` | `20 Liters 🪣` → `Giant Tank` | `10` → `Medium Tank` | `5` → `JUG` | No |
| `PP2-MATH-X.127_Safari_Animal_Bar_Graph_127.csv` | `Elephants 🐘` → `30 Votes` | `Lions 🦁` → `20` | `Zebras 🦓` → `10` | No |
| `PP2-MATH-X.128_Kenyan_Shilling_Change_Math_128.csv` | `100 - 90 KSh` → `10 KSh` | `100` → `20` | `50` → `10` | No |
| `PP2-MATH-X.129_Number_Line_Mastery_0_to_100_129.csv` | `89 ➔` → `90` | `79 ➔` → `80` | `99 ➔` → `100` | No, but see §4 — "99➔100" doesn't match its own row's "80s" prompt once the real 80s pair is lost |
| `PP2-MATH-X.130_Addition_Sums_to_20_Challenge_130.csv` | `17 + 3` → `20` | `16` → `20` | `15` → `20` | **Yes** — both "20" |
| `PP2-MATH-X.131_3D_Shape_Prism_Pyramid_131.csv` | `Prism 📦` → `Rectangle Faces` | `Pyramid 🔺` → `Triangle Faces` | `Sphere ⚽` → `Round Ball` | No |
| `PP2-MATH-X.132_Fraction_Half_and_Quarter_132.csv` | `4 Quarters 🍕` → `Whole` | `2` → `Whole` | `1` → `1/4 Part` | No (but pair_1 and lost-pair share "Whole") |
| `PP2-MATH-X.133_Measurement_Clock_Hours_133.csv` | `10 OClock 🕙` → `10:00` | `11` → `11:00` | `12` → `12:00` | No |
| `PP2-MATH-X.134_Spatial_Compass_Directions_134.csv` | `South 🧭` → `Bottom` | `North 🧭` → `Top` | `West 🌇` → `Left (Sunset)` | No, but East never appears anywhere |

**Four files in this set are unsolvable, not just incomplete** (duplicate right-side values mean a child cannot tell which card matches which): `X.117`, `X.120`, `X.121`, `X.130`.

**Suggested fix (applies to all 20 files)**: shift `target_count`→`pair_1_left`, `target_word`→`pair_1_right`, current `pair_1`→`pair_2`, current `pair_2`→`pair_3`, then clear `target_count`/`target_word`. For `X.117`, `X.120`, `X.121`, and `X.130` specifically, an additional content fix is needed afterward because two of the three pairs legitimately share the same answer value (e.g. X.130's "16+4" and "15+5" both equal 20) — the underlying numbers need to be changed so all three right-side values are distinct once unshifted.

### Files confirmed CLEAN of the shift bug (positions 1–50, i.e. `PP2-MATH-1.1.1` through `PP2-MATH-X.114`)

All 50 of these files use the `sorting`→`matching` template with pairs fully populated in `pair_1_left/right` through `pair_3_left/right`, and empty `target_count`/`target_word`. No shift, no data loss, no duplicate-by-construction right-side values from this bug class. (Separate, unrelated duplicate-content bugs were found in a few of these files — see §3 below — but they are authoring errors, not the column-shift bug.)

---

## 3. Sibling bug check — content/filename mismatch (10-consecutive-file duplication pattern)

**Not found anywhere in files 1–70.** Every file's `lesson_title` and row content matches its own filename's stated topic. No block of files was found echoing content from a different file ~5 positions away, unlike the pattern reported in the second half.

One minor **internal** topic drift (not a cross-file mismatch) was found:
- `PP2-MATH-X.129_Number_Line_Mastery_0_to_100_129.csv`: the matching row's prompt literally says "Match 80s number line!" but after the shift bug drops the true `89➔90` pair, the two pairs that actually render are `79➔80` and `99➔100` — the second of which isn't an "80s" pair at all (it's 90s/100). Once the shift is fixed this self-resolves, since the real 80s pair (89→90) will be restored.

---

## 4. All other concrete bugs found, by file

### Factual errors (highest priority — a parent/teacher would catch these immediately)

- **`PP2-MATH-4.1.27_Measurement_Kenyan_Shilling_Notes_50_100.csv`, row 2 (Q1)**: "Which note features a **yellow** background and 50 Shillings value?" with correct_answer "KSh 50 Note." **Wrong** — the real Kenyan KSh 50 note (both the 2019 and 2024 Central Bank of Kenya series) is **pink**, not yellow; no Kenyan banknote is yellow. Same error repeated in row 6, pair_1: `🟨 Yellow Note → KSh 50 🟨`. Fix: change to pink (🩷) in both places. (The file's other claims — KSh 100 = purple, KSh 200 = blue — are correct.)
- **`PP2-MATH-4.1.27`, row 7, pair_3**: `🪙 100 Shilling Coin → Equals KSh 100 Note 🪙`. Kenya has **no 100-shilling coin** — the highest circulating coin is KSh 40. This teaches a currency fact that doesn't exist. Fix: replace with a real equivalence (e.g. two KSh 50 notes = KSh 100).

### Grammar / spelling

- **`PP2-MATH-X.107_Underwater_Pearl_Addition_107.csv`, row 2**: "If **an** clam has 6 pearls" → should be "a clam."
- **`PP2-MATH-3.1.21_Geometry_2D_Shapes_Advanced.csv`, row 3 (Q2)**: "How many sides does **an** hexagon have?" → should be "a hexagon."
- **`PP2-MATH-X.104_Space_Alien_3D_Shape_Search_104.csv`, row 4**: "Which 3D shape looks like **a** alien pyramid temple?" → should be "an alien pyramid temple."
- **`PP2-MATH-X.104`, row 5, pair**: `⚽ Sphere → Can Roll set Free ⚽` — "Can Roll set Free" is not coherent English. Fix: "Can Roll Freely" or "Rolls Anywhere," to match the parallel style of sibling pairs ("Can Roll and Stack," "Flat Square Sides").
- **Missing apostrophe "OClock"** (recurring, present even outside the previously-reported second half):
  - `PP2-MATH-X.124_Circus_Clock_Hours_Show_124.csv`, row 3 (speak_repeat): "CIRCUS ACCORDION SHOW AT FOUR **OCLOCK**!" and row 4 (dropped pair): `"4 OClock 🕓"` — should be "O'Clock" in both.
  - `PP2-MATH-X.133_Measurement_Clock_Hours_133.csv`, row 3: "IT IS TEN **OCLOCK**!" and row 4 (dropped pair): `"10 OClock 🕙"` — should be "O'Clock" in both.
  - (Files `4.1.26` and `4.1.28` in this same half correctly use "o'clock"/"O'Clock" — this is an inconsistency specific to the X.124/X.133 milestone files, not a book-wide habit in this half.)

### Wrong/misleading visuals

- **`PP2-MATH-3.1.21_Geometry_2D_Shapes_Advanced.csv`, row 5, pair_3**: `🛑 Pentagon → 5 Sides 🛑` — 🛑 is a stop-sign/**octagon** emoji (8 sides), not a pentagon.
- **`PP2-MATH-3.1.21`, row 7, pair_3**: `🛑 Hexagon → 6 Sides 🛑` — the same octagon emoji is reused here for "hexagon," inconsistent with its row-5 usage and still factually 8-sided, not 6.
- **`PP2-MATH-3.1.21`, row 6, pair_3**: `🔷 6 Corners → Hexagon 🔷` — 🔷 is a diamond/rhombus (4 sides), not a hexagon. Fix: since no accurate hexagon/pentagon emoji exists in Unicode, use the CSV's own `prompt_image`/custom-image mechanism instead of a wrong-shaped emoji stand-in.

### Unsolvable / ambiguous matching rows caused by duplicate values (a different root cause than the shift bug — plain authoring duplication, found in files that otherwise have NO shift bug)

- **`PP2-MATH-X.105_Circus_Clown_Pattern_Juggle_105.csv`, row 5**: left-side value "🔴 Red Ball" appears twice (pair_1 → "Starts AB Pattern," pair_3 → "Repeats Pattern") — two visually identical draggable tiles map to two different texts, so a child can't tell which is which.
- **`PP2-MATH-X.106_Superhero_Shield_Number_Match_106.csv`, row 5**: right-side value "Even Number 🛡️" appears twice (Shield 12 and Shield 20 both map to it) — unsolvable by matching.
- **`PP2-MATH-X.108_Safari_Animal_Count_Showdown_108.csv`, row 7**: pair_1 "🐾 15 - 5 → 10 Animals 🐾" and pair_3 "🐾 20 - 10 → 10 Animals 🐾" have identical right-side text. Fix: change one equation so the answer differs.
- **`PP2-MATH-X.113_Pattern_Master_Rule_Breaker_113.csv`, row 5**: all three right-side values are the literal identical string "Rule Breaker ❌" — fully unsolvable. Fix: make each unique, e.g. "7 is the Rule Breaker ❌," "14 is the Rule Breaker ❌," "22 is the Rule Breaker ❌."
- **`PP2-MATH-2.1.15_Subtraction_Take_Away_Sums_to_20.csv`, row 5**: pair_2 and pair_3 right-side both read "Left 10 🥚" (20-10=10 and 15-5=10) — visually indistinguishable targets.
- **`PP2-MATH-2.1.18_Number_Bonds_Friends_of_10_and_20.csv`, row 5**: all three pairs share the identical right side "Friend of 10 🤝." Row 6: all three pairs share "Friend of 20 🤝." Row 7: pair_1 and pair_2 both read "Makes 10 🔟." Sibling files in the same set (e.g. `2.1.15` row 7, `2.1.17` rows 6–7, `2.1.19` rows 5/7) correctly give each pair a unique label (e.g. "Answer 10/12/13") — file `2.1.18` and the row-5 case in `2.1.15` should follow that already-established pattern.

### Answer giveaway via inconsistent option formatting (correct option is the only one with extra descriptive text, letting a child guess by format instead of calculating)

- **`PP2-MATH-4.1.27`, row 2 (Q1)**: options "KSh 20 / **KSh 50 Note** (✓) / KSh 100 / KSh 200" — only the correct option has "Note" appended.
- **`PP2-MATH-4.1.27`, row 3 (Q2)**: "KSh 50 / KSh 20 / **KSh 100 Note** (✓) / KSh 500" — same pattern.
- **`PP2-MATH-4.1.28_Measurement_Buying_and_Giving_Change.csv`, row 2 (Q1)**: "KSh 10 / **KSh 20 Change** (✓) / KSh 30 / KSh 5" — only correct option has "Change" appended.
- **`PP2-MATH-4.1.28`, row 3 (Q2)**: "**KSh 10 Change** (✓) / KSh 5 / KSh 15 / KSh 0" — same pattern.
- **`PP2-MATH-X.104_Space_Alien_3D_Shape_Search_104.csv`, rows 2–4**: all three multiple-choice prompts literally embed the correct shape name in the question text itself ("looks like a space rocket booster **cylinder**?", "looks like an alien space moon **sphere**?", "looks like a alien **pyramid** temple?") — trivially answerable without shape-recognition reasoning, defeating the lesson's purpose. Fix: remove the shape name from the prompt text.

### Bare-emoji correct answer with no word, inconsistent with worded distractors (risky for pre-readers; same-row distractors have text, correct answer doesn't)

- **`PP2-MATH-X.127_Safari_Animal_Bar_Graph_127.csv`, row 2**: option_1 (🐘, correct) is bare emoji, while option_2 "Lions (20 Votes)" and option_3 "Zebras (10 Votes)" are fully worded. Fix: "Elephants (30 Votes)" for parity.
- **`PP2-MATH-X.131_3D_Shape_Prism_Pyramid_131.csv`, row 2**: option_1 (📦, correct) bare vs. "Pyramid 🔺" / "Sphere ⚽" worded. Fix: "Prism 📦."
- **`PP2-MATH-X.132_Fraction_Half_and_Quarter_132.csv`, row 2**: option_1 (🍕, correct) bare vs. "Two Halves (1/2)" / "Whole" worded. Fix: "Four Quarters 🍕."
- **`PP2-MATH-X.122_Pirate_3D_Pyramid_Challenge_122.csv`, row 2**: all three options (🔺, 📦, ⚽) are bare emoji with no shape name — internally consistent but still risky with no text anchor for a non-reader.
- **`PP2-MATH-X.120_PP2_Math_Super_Master_120.csv`, row 2**: all three options are the identical bare emoji 🏆 with no distinguishing text at all, and only option_1 is marked correct — a child has no visual way to tell the "right" trophy from the two "wrong" ones. Effectively an unfair 1-in-3 guess. Fix: give each option distinct text, or convert to a single celebratory tap-screen instead of multiple-choice.

### Other inconsistencies / unit & style problems

- **`PP2-MATH-X.126_Underwater_Capacity_Liters_Reef_126.csv`, row 4**: `target_word="Giant Tank"`, `pair_1_right="Medium Tank"`, but `pair_2_right="JUG"` (random ALL CAPS, breaks the "___ Tank" pattern).
- **`PP2-MATH-X.127`, row 4** and **`PP2-MATH-X.128_Kenyan_Shilling_Change_Math_128.csv`, row 4**: the lost (shifted-away) pair has a unit suffix ("30 Votes," "10 KSh") but the two pairs that actually render are bare numbers with no unit ("20," "10" / "20," "10") — confusing once isolated from context.
- **`PP2-MATH-X.134_Spatial_Compass_Directions_134.csv`**: row 2 options are ALL CAPS ("SOUTH 🧭", "NORTH", "EAST") while row 4 matching pairs are Title Case ("North 🧭", "West 🌇", "South 🧭") — inconsistent capitalization within one file.
- **`PP2-MATH-X.115_Spatial_Compass_Directions_115.csv`, row 2**: option_1 has a compass emoji ("NORTH 🧭") but option_2/3 ("SOUTH", "EAST") don't — minor visual inconsistency. Also the prompt "Which compass direction points STRAIGHT UP **towards the sky** on a map?" is conceptually confusing for a 5-6 year old (a map direction doesn't point at the sky). Suggest: "Which direction is at the TOP of a map?"
- **`PP2-MATH-X.109_Kenyan_Shilling_Market_Math_109.csv`** uses "KES" while **`PP2-MATH-X.119_Pirate_Coins_Change_Math_119.csv`** uses "KSh" for the same currency — inconsistent abbreviation across sibling lessons a child will see back to back.
- **`PP2-MATH-3.1.24_Geometry_Fractions_Half_and_Quarter.csv`, row 2 (Q1)**: options "2 Equal Parts (✓) / 3 Equal Parts / 4 Equal Parts / 1 Part" — the last distractor says "1 Part" instead of "1 Equal Part," breaking the pattern (doesn't leak the answer, just an inconsistency worth tidying).

### Minor scope/pedagogy observations (not hard bugs)

- **`PP2-MATH-4.1.32_Measurement_Master_Grand_Master.csv`, row 7**: introduces "1 Liter = 1000 mL" — a liter-to-milliliter conversion that is not taught anywhere else in this or the prerequisite capacity lesson (`4.1.30`), and is developmentally advanced for PP2 (typically taught much later in Kenyan CBC). Not factually wrong, but likely confusing without scaffolding.
- **`PP2-MATH-4.1.31_Measurement_Calendar_Months_of_Year.csv`**: only teaches Jan–Mar, Apr–Jun, Oct–Dec in its sorting rows; Jul/Aug/Sep are never covered. Not wrong, just incomplete.
- **`PP2-MATH-1.1.10_Numbers_0_to_100_Grand_Master.csv`, row 6**: pairs 1–2 follow a "place → number range" pattern, but pair 3 ("💯 Golden 100 → Max Power 💯") breaks that pattern with non-range text.
- **`PP2-MATH-1.1.2_Dinosaur_Egg_Count_21_to_40.csv`, row 7**: pair_1 uses "20 Eggs" even though the lesson's own declared range (filename and title) is 21–40.
- **`PP2-MATH-2.1.13_Addition_Combining_3_Numbers.csv`, row 5**: pair_1 (2+3+5=10) and pair_2 (4+1+5=10) share the same sum; differentiated only by an incidental color emoji, so a child could match by color instead of computing. Fix: change one equation so sums differ.
- **`PP2-MATH-X.102_Dinosaur_Skip_Counting_Tracks_102.csv`, row 7**: mixes a +5 skip and a +10 skip from the same base (10→15, 10→20) in one matching set, rather than illustrating one consistent skip-count rule — individually correct, mildly muddled pedagogically.

### Checked and found CLEAN in this half

- Tally-mark glyphs (`5.1.34`, `5.1.35`, `X.116`): counts and bundling correct where legible; `X.116`'s only tally issue is the shift bug already covered above, not a wrong glyph count.
- Answer-key index vs. rendered count/target in `count_and_tap`/`count_objects`-style rows: all correct_answer indices matched their actual options and underlying arithmetic across every file checked.
- Duplicate multiple-choice options (same emoji 2–3× as different options) in "grand master"/milestone lessons: none found except the `X.120` trophy case already listed above (which is a bare-emoji/no-distinguishing-text problem, not a literal duplicate-option-string bug, though it has the same practical effect).
- Binary-choice prompts with an unexplained third option: none found.
- CSV comma-shift from unquoted commas in text fields: none found — all quoted fields containing literal commas (e.g. bar-graph prompts listing "5 Apples, 3 Bananas, 8 Oranges") parsed correctly via `fgetcsv()`.
- `memory_match` (`3.1.21`) and `spot_find` (`3.1.22`) rows: verified against the importer/front-end code — both are legitimate, correctly wired mechanics; their bare-emoji options are fine by design for these mechanics (visual flip-matching, not text comparison).

---

## 5. Design/consistency observations

- The audit surfaced a clear **template-driven** pattern, not a position-driven one: files using the richer 6–7 row `sorting`/`multiple_choice` template (positions 1–50) are structurally sound; files using the terser 3-row `matching`/`speak_repeat`/`multiple_choice` milestone template (positions 51–70, i.e. `X.115`–`X.134`) are **uniformly** broken by the shift bug. A single corrective script applying the pair-shift fix across `X.115`–`X.134` (plus the 4 files needing an additional numeric fix for duplicate answers) would very likely resolve all 20 in one pass.
- There's a sharp content-depth cliff at `X.115`: files `X.107`–`X.114` give 6 questions per lesson with rich Kenyan-context theming; `X.115`–`X.134` give only 3 questions per lesson — noticeably thinner practice, and this is exactly the block carrying the structural bug.
- The bare-emoji-correct-answer-vs-worded-distractors pattern recurs across at least 4 files in the X-series (`X.122`, `X.127`, `X.131`, `X.132`) — looks like a systemic authoring habit worth a dedicated pass across the whole X-series, not isolated typos.
- A consistent, deliberate house style runs through the early files (`1.1.x`–`2.1.x`): matching pairs embed the same emoji on both sides as a pre-reader visual aid — a good design choice overall, but it occasionally (file `2.1.13`) accidentally masks two equal answers.
- File `116`'s most recent edit (per filesystem mtime) was one day before this audit, yet it still carries the shift bug — whatever recent pass touched it did not fix this issue, and whatever pass cleaned files `107`–`114` did not reach `115`–`134`.

---

## 6. Quality verdict

Overall, the "classic" curriculum body of this half — the `1.1.x` Numbers block, `2.1.x` Operations block, `3.1.x` Geometry block, `4.1.x` Measurement block, `5.1.x` Data Handling block, and the early X-series files through `X.114` (50 files in total) — is in solid shape: arithmetic is correct throughout, no column-shift or comma-parsing bugs were found, and the issues present are modest polish items (a couple of real-world factual slips on Kenyan currency, a few grammar articles, some duplicate-label matching rows, and some answer-giveaway formatting) that a single careful copyedit pass could clear in an afternoon. However, the second block of this half — the 20 milestone files `X.115` through `X.134` — is **not fit to ship as-is**: every one of them loses its first matching pair to the exact same column-shift bug previously thought to be confined to files 71–140, and four of them (`X.117`, `X.120`, `X.121`, `X.130`) are outright unsolvable puzzles for a child because the surviving pairs share identical right-side answers. This means the "second-half" bug's true footprint starts at least 20 files earlier than assumed, inside what was called the clean first half, and any remediation plan for files 71–140 must be expanded to also cover `X.115`–`X.134` before this content reaches a PP2 classroom.
