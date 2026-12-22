# Content Audit — Play Group English, second half (positions 56–110)

Audited directory: `database/csv_imports/play_group_english`
Scope: sorted file-list positions 56–110 (55 files, confirmed via `ls | sort`), covering:
- PG-ENG-3.2.56 → PG-ENG-3.2.60 (Nursery rhymes)
- PG-ENG-4.1.61 → PG-ENG-4.2.70 (Fable/story lessons)
- PG-ENG-5.1.71 → PG-ENG-5.1.75 (Tracing / writing readiness)
- PG-ENG-X.76 → PG-ENG-X.110 (X-series themed reskins — dinosaur, pirate, space, circus, superhero, underwater, safari, phonics/grammar/vocab specials, milestone masters)

## 1. Coverage confirmation

All 55 files were parsed completely with a throwaway PHP script using the real `fgetcsv()` (matching `app/Services/QuestionBankCsvImporter.php`'s parser), not naive shell/awk comma-splitting. Every row of every file was read in full, field by field.

- Header check: all 55 files matched the exact 19-column header (`question_type,lesson_title,prompt,prompt_image,prompt_audio,correct_answer,option_1,option_2,option_3,option_4,count_emoji_or_image,target_count,target_word,pair_1_left,pair_1_right,pair_2_left,pair_2_right,pair_3_left,pair_3_right`) — no mismatches.
- Column-count check: `fgetcsv()` returned exactly 19 fields on every data row in every file — **no comma-shift bug (class b) found in this half.**
- `correct_answer` is `1` on every row in this half (option_1 is always the right answer) — consistent, not a bug.
- No `question_type = spelling` rows exist anywhere in positions 56–110 (spelling/phonics letter-lessons live earlier in the book), so bug-class (e) (spelling target_word/image/audio correspondence) does not apply to this half.
- Confirmed the previously-fixed "128 trivial self-matching" issue holds throughout this half: every `matching` question has genuinely different left/right values (words↔definitions, words↔images, or category↔example) — no `Apple→Apple`-style self-matches were found.

## 2. Concrete bugs found

### Bug 1 — Matching question mechanically meaningless: all three answers identical
**File:** `PG-ENG-5.1.74_Tracing_Circle_Shapes.csv`, Row 7, question "Match round objects to shapes!"
```
pair_1_left: Sun     pair_1_right: Circle
pair_2_left: Ball    pair_2_right: Circle
pair_3_left: Wheel   pair_3_right: Circle
```
All three right-side tiles say "Circle." A child can't distinguish which "Circle" tile belongs to Sun vs. Ball vs. Wheel — any arrangement looks correct, defeating the purpose of a matching exercise.
**Fix:** give each pair a distinct right-side value, e.g. `Sun→Round Sun`, `Ball→Round Ball`, `Wheel→Round Wheel` (or vary the shape word: Sun→Circle, Ball→Sphere-ish Circle, Wheel→Spinning Circle).

### Bug 2 — Duplicate matching left-side value
**File:** `PG-ENG-3.2.57_Humpty_Dumpty_Sat_Wall.csv`, Row 7, "Match Humpty Dumpty story lines!"
```
pair_1_left: Humpty Dumpty   pair_1_right: Sat On A Wall
pair_2_left: Humpty Dumpty   pair_2_right: Had A Great Fall
```
Both left tiles read "Humpty Dumpty," so the two pairs are visually indistinguishable from each other.
**Fix:** vary the left label, e.g. `Humpty Dumpty`/`Sat On A Wall` and `After He Fell`/`Had A Great Fall`.

### Bug 3 — Duplicate matching right-side value
**File:** `PG-ENG-X.93_Action_Verb_Safari_93.csv`, Row 8, "Match actions to body parts!"
```
pair_1_left: Clap   pair_1_right: Hands
pair_3_left: Wave   pair_3_right: Hands
```
Two different actions (Clap, Wave) both map to the identical right-tile "Hands."
**Fix:** differentiate, e.g. `Wave→Arm` or `Wave→One Hand` vs. `Clap→Two Hands`.

### Bug 4 — Duplicate matching value (×2 in the same file)
**File:** `PG-ENG-X.107_Safari_Grammar_Intro_107.csv`
- Row 8, "Match word types to examples!": `pair_1_left: Noun / Lion` and `pair_3_left: Noun / Apple` — both left tiles say "Noun."
- Row 9, "Match grammar categories!": `pair_1_right: Noun` (Naming Word→Noun) and `pair_3_right: Noun` (Thing→Noun) — both right tiles say "Noun."

Both exercises in this file duplicate a value on the same side.
**Fix:** Row 8 — relabel to distinguish, e.g. "Animal Noun"/Lion and "Food Noun"/Apple. Row 9 — likewise distinguish the two Noun outputs, or replace one category with a different concept.

### Bug 5 — Wrong word taught (confidently vs. confidentially)
**File:** `PG-ENG-X.108_Spoken_English_Confidence_108.csv`, Row 5 (speak_repeat)
```
prompt:       Say out loud clearly: I CAN SPEAK ENGLISH CONFIDENTLY!
option_1:     I Can Speak English Confidentially
target_word:  I Can Speak English Confidentially
```
The prompt (read aloud) correctly says "confidently" (with self-assurance), but the displayed/spelled answer and `target_word` say "confidentially" (meaning secretly/privately) — a different word with an unrelated meaning. This teaches the wrong vocabulary to a 3–5 year old.
**Fix:** change `option_1` and `target_word` to "I Can Speak English Confidently" to match the (correct) prompt.

### Bug 6 — Raw image filename leaking into a text-matching answer
**File:** `PG-ENG-X.83_Circus_Phonics_Rhyme_Carnival_83.csv`, Row 8, "Match carnival treats!"
```
pair_1_left: Bell      pair_1_right: Ring Bell
pair_2_left: Popcorn   pair_2_right: carnival_popcorn.webp
pair_3_left: Ticket    pair_3_right: Entry Pass
```
Pairs 1 and 3 correctly show descriptive text answers; pair 2 shows the literal filename string `carnival_popcorn.webp` instead of a word like "Popcorn Bag." If the UI renders this cell as plain text (as it must for its two siblings in the same question), the child would see the raw filename on screen.
**Fix:** replace with a descriptive label consistent with its siblings, e.g. `Popcorn Bag` or `Popcorn Snack`.

### Bug 7 — Milestone "trophy" emoji used for items that aren't trophies
A recurring pattern across six milestone/"Master"/"Champion" lessons: the multiple-choice "correct answer" for a reward collectible is the bare 🏆 emoji with no accompanying word, and in several cases the prompt/image explicitly name the item something else (badge, diploma, emblem) — a trophy icon standing in for a different object, with no readable word for a non-reading child (and nothing for the narration/TTS layer to speak).

- `PG-ENG-3.2.60_Nursery_Rhyme_Master.csv` Row 5 — prompt: "Touch the shiny Nursery Rhyme Master **Badge**!", `prompt_image: rhyme_badge.webp`, `option_1: 🏆`. Badge vs. trophy mismatch.
- `PG-ENG-5.1.75_Writing_Readiness_Master.csv` Row 5 — prompt says "**Trophy**" but `prompt_image: master_writing_badge.webp` says "badge" — the image filename and the prompt text already disagree with each other, before even counting the bare-emoji issue.
- `PG-ENG-X.101_Dinosaur_Phonics_Rumble_101.csv` Row 4 — prompt: "Touch the shiny Dino Master **Badge**!", `prompt_image: rumble_badge.webp`, `option_1: 🏆`. Badge vs. trophy mismatch.
- `PG-ENG-X.110_Play_Group_English_Grand_Champion_110.csv` Row 7 — prompt: "Touch the official Play Group English **Diploma**!", `prompt_image: champion_diploma.webp`, `option_1: 🏆`. A diploma represented by a trophy emoji is a clear wrong-icon bug (should be something like 📜 or 🎓). Note Row 8 in the same file, immediately after, correctly uses 🏆 for an actual "Grand Champion Trophy" — so the same emoji is reused for two different named objects within one lesson.
- `PG-ENG-X.84_Superhero_Letter_Shield_84.csv` Row 4 — prompt: "Touch the superhero **emblem** stamped with letter P!", `prompt_image: hero_power_badge.webp`, `option_1: 🏆`. Emblem/badge vs. trophy mismatch.

(By contrast, `PG-ENG-4.2.70_Storybook_Safari_Master.csv` Row 5 and `PG-ENG-X.100_Letter_Recognition_Master_100.csv` Row 5 correctly call the item a "Trophy" and use 🏆 — those are fine.)

**Fix:** either swap in the correct emoji+word per item (🎖️ "Badge", 📜 "Diploma", 🛡️ "Emblem") or — preferably, per this project's locked narration/TTS architecture — replace the bare emoji with a plain descriptive word option (e.g. "Badge", "Diploma") that can actually be read/spoken aloud to a non-reading child, and make the `prompt`/`prompt_image` filename/`option_1` all agree on what the object is.

## 3. Design / consistency observations (not hard bugs, but worth a pass)

- **Compound-label phonics ambiguity:** In `PG-ENG-X.79_Pirate_Phonics_Code_79.csv` (Rows 2 and 3) and `PG-ENG-X.102_Pirate_Letter_Quest_102.csv` (Row 5), the prompt asks the child to follow a specific sound (`/m/`, `/c/`), but the answer label is a two-word phrase where the *second* word carries the target sound ("Treasure Map" for /m/, "Gold Coin" for /c/). Everywhere else in the book this pattern puts the target-sound word *first* ("Star Shield" for /s/, "Fly Power" for /f/, "Pirate Ship" for /p/). If these labels are ever shown as text (not purely image+audio), a child sounding out the first letter would land on the wrong letter ("Treasure" → T, not M). Recommend reordering ("Map of Treasure") or shortening to a single word ("Map", "Coin") to match the rest of the book's convention.
- **Weak/near-trivial matching pair:** `PG-ENG-5.1.71_Tracing_Straight_Lines.csv` Row 7 ("Straight"→"Straight Line", "Curved"→"Curved Line", "Zigzag"→"Zigzag Line") just appends the word "Line" to each term, so it's solvable by first-word pattern-matching without real comprehension — an echo of the self-matching bug class. Sibling lessons `PG-ENG-5.1.75_Writing_Readiness_Master.csv` Row 8 and `PG-ENG-X.97_Tracing_Fun_Path_97.csv` Row 7 use a stronger, varied version of the exact same exercise ("Straight"→"Straight Line", "Curved"→"Rainbow Arc", "Zigzag"→"Mountain Peaks"). Recommend aligning File 71 to the stronger version already used elsewhere in the book.
- **Loose theming / title-content looseness (milder cousin of the title/content mismatch class):** `PG-ENG-X.89_Color_Phonics_Safari_89.csv` is titled "...Safari" but teaches pure color phonics (Red/Blue/Yellow) with no safari or animal content. `PG-ENG-4.2.70_Storybook_Safari_Master.csv` similarly blends "Storybook" and "Safari" branding onto a pure fable recap. Not factually wrong, just a branding mismatch — worth a pass if titles are meant to signal actual lesson content.
- **Curriculum-level fit:** `PG-ENG-X.107_Safari_Grammar_Intro_107.csv` introduces formal grammatical terms "Noun" and "Verb" to a Playgroup (ages 3–5) audience. The content itself is accurate, but this level of abstraction is unusual for CBC Playgroup and may be worth a curriculum-fit review independent of the duplicate-value bug already flagged above.
- **Minor grammar nit:** `PG-ENG-X.102_Pirate_Letter_Quest_102.csv` Row 3, `option_1: "Legend Chest"` reads awkwardly next to its own prompt's adjective "legendary" ("Touch the legendary pirate chest..."); "Legendary Chest" would read more naturally.

## 4. Quality verdict

The second half of the Play Group English book is in noticeably better shape than the first half's known-bug list suggested it might be: the comma-shift class of bug is entirely absent here, the previously-fixed 128 self-matching pairs stay fixed throughout, and there are no duplicate-option or letter/title-mismatch bugs as severe as the book's flagship "Girl vs. Giraffe/Goat" defect. That said, this half has its own flavor of the same underlying authoring sloppiness: duplicate matching values recur five times across four files (most seriously the all-"Circle" matching board in Tracing Circle Shapes, which is genuinely unsolvable as a discriminating exercise), a real word-substitution error teaches "confidentially" where "confidently" was intended, a raw image filename leaks onto screen in one matching pair, and a cluster of six milestone "Master/Champion" lessons represent badges, diplomas, and emblems with a bare, un-narratable trophy emoji that sometimes doesn't even match the object named in the prompt. None of these would make a lesson unusable, but a Kenyan parent or teacher sitting with a 3–5 year old would notice the Circle-matching exercise doesn't work as intended, would catch the wrong word in the confidence lesson, and would see a stray filename flash on screen — all fixable with small, targeted CSV edits rather than a structural rework.
