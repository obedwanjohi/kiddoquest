# PP1 English Content Audit — Second Half (files 61–120 of 120, sorted order)

Scope: `database/csv_imports/pp1_english`, sorted positions 61–120, i.e. files `PP1-ENG-X.102_*` through `PP1-ENG-X.120_*` (19 files) and `PP1-ENG-X.59_*` through `PP1-ENG-X.99_*` (41 files). 60 files total.

## 1. Coverage confirmation

- All 60 files in scope were read in full, every row, every column, using a throwaway PHP script in the scratchpad temp dir (`dump_csv.php`) that parses each file with real `fgetcsv()` against the exact 19-column header. The script flags any header mismatch or column-count mismatch automatically — **none were found**. All 60 files parsed cleanly to exactly 3 data rows each (1 `multiple_choice`, 1 `speak_repeat`, 1 `matching`), matching the expected header exactly.
- No CSV comma-shift corruption was found in this half (bug class "a" — clear across all 60 files).
- No literal-digit glyph corruption (the "7-instead-of-boxed-letter" bug seen in the first half) was found anywhere in this half — checked all 60 files for stray lone digits outside the `correct_answer`/`target_count` columns; none found.
- The scratchpad script was later overwritten by an unrelated concurrent audit (of `pp2_cre`) mid-session; this did not affect my already-completed dump output for this book, which was captured to a separate file before that happened. No CSVs in `pp1_english` were edited — this audit is read-only as instructed.

## 2. Concrete bugs found

### A. Pervasive bug: bare-emoji "correct answer" with no descriptive text (matches known bug classes — generic bare symbol / bare-symbol options next to fully-labeled siblings)

In 22 of the 60 files, the `multiple_choice` question's `correct_answer` (`option_1`) is a lone emoji with zero text, while the two distractor options are plain text (or vice-versa in format) — so the only information a child needs to "solve" the question is "tap the one with a picture on it," not the actual phonics/vocabulary/grammar content being tested. In several files this is compounded by the prompt literally asking for a letter or a word, while the answer shown is a picture.

- `PP1-ENG-X.61_Pirate_Cove_Alphabet_Treasure_61.csv`, Row 2 — prompt "Which gold coin has Letter P on it?"; `option_1`=`option_2`=`option_3`=`🪙` (all three identical bare coins). **Unsolvable except by guessing** — this is the exact "Grand Master"-style all-options-identical bug, found here in a non-milestone lesson. Fix: give each coin a letter label, e.g. "Coin P 🪙" / "Coin Q 🪙" / "Coin R 🪙".
- `PP1-ENG-X.63_Space_Rocket_Phonics_Launch_63.csv`, Row 2 — correct answer is bare `🚀` next to labeled `Moon 🌙` / `Star ⭐`. Fix: `Rocket 🚀`.
- `PP1-ENG-X.65_Circus_Clown_Alphabet_Juggle_65.csv`, Row 2 — prompt "Which circus ball has Letter C on it?"; correct answer is `🎪` (a circus tent, not even a ball, and shows no letter) next to `Ball A` / `Ball B`. Fix: `Ball C`.
- `PP1-ENG-X.67_Superhero_Phonics_Letter_Shield_67.csv`, Row 2 — prompt asks for "Letter S"; correct answer is bare `🛡️` (no letter visible) next to `Shield A` / `Shield B`. Fix: `Shield S`.
- `PP1-ENG-X.69_Underwater_Mermaid_ABC_Reef_69.csv`, Row 2 — prompt asks for "Letter M"; correct answer bare `🦪` next to `Pearl A` / `Pearl B`. Fix: `Pearl M`.
- `PP1-ENG-X.71_Phonics_Letter_Sound_Showdown_71.csv`, Row 2 — prompt "Which **letter** makes the /s/ sound like Sun?"; correct answer is `☀️` (a picture of the sun, not the letter S at all) next to plain letters `A` / `B`. This is a genuine answer-format mismatch (asks for a letter, answer is a picture), same class as the known tracing-lesson bug. Fix: correct answer should be the letter `S`.
- `PP1-ENG-X.77_Storybook_Moral_Lesson_Recap_77.csv`, Row 2 — prompt "What moral lesson did the Little Red Hen teach us?"; correct answer is bare `🐔` next to text distractors `Be Lazy` / `Run Away`. The answer never states the moral. Fix: `Work Hard 🐔`.
- `PP1-ENG-X.80_Spoken_English_Confidence_Builder_80.csv`, Row 2 — prompt "Say 'GOOD MORNING LEO!'"; correct answer bare `☀️` next to `Bye` / `No`. Fix: `Good Morning ☀️`.
- `PP1-ENG-X.83_Pirate_Cove_Alphabet_Treasure_83.csv`, Row 2 — correct answer bare `🪙` next to plain `A` / `B`.
- `PP1-ENG-X.85_Space_Rocket_Phonics_Launch_85.csv`, Row 2 — correct answer bare `🚀` next to `Moon 🌙` / `Star ⭐` (same issue as #63, see also duplicate-content note below).
- `PP1-ENG-X.87_Circus_Clown_Alphabet_Juggle_87.csv`, Row 2 — prompt asks for "Letter J"; correct answer bare `🎪` (tent, no letter) next to `Ball A` / `Ball B`.
- `PP1-ENG-X.89_Superhero_Phonics_Letter_Shield_89.csv`, Row 2 — prompt asks for "Letter H"; correct answer bare `🛡️` next to `Shield A` / `Shield B`.
- `PP1-ENG-X.91_Underwater_Mermaid_ABC_Reef_91.csv`, Row 2 — prompt asks for "Letter S"; correct answer bare `🦪` next to `Pearl A` / `Pearl B`.
- `PP1-ENG-X.97_Pirate_Pre_Writing_Map_Tracing_97.csv`, Row 2 — prompt "Trace the X path on the pirate map!"; correct answer is `🏴‍☠️` (a pirate flag — not an X-shape) next to `Circle` / `Line`. Doesn't actually depict the traced path being tested.
- `PP1-ENG-X.98_Space_Grammar_Adjective_Galaxy_98.csv`, Row 2 — prompt "Which **word** describes the BRIGHT star?" (explicitly asks for an adjective word); correct answer is bare `⭐` (a picture, not a word) next to `DARK` / `SMALL`. Every sibling adjective lesson in this book (e.g. file 106, "RED ❤️") correctly states the word; this one doesn't. Fix: `BRIGHT ⭐`.
- `PP1-ENG-X.99_Circus_Storybook_Moral_Fun_99.csv`, Row 2 — prompt "What did the Town Musicians teach us?"; correct answer bare `🎶` next to `Fight` / `Give Up`. The matching question in the same file correctly names the moral as "Teamwork" — the MC question should too. Fix: `Teamwork 🎶`.
- `PP1-ENG-X.108_Storybook_Moral_Lesson_Mastery_108.csv`, Row 2 — prompt "What lesson did the Boy Who Cried Wolf teach us?"; correct answer bare `💖` (an ambiguous heart, doesn't convey "tell the truth") next to `Keep Lying` / `Run Away`.
- `PP1-ENG-X.111_Spoken_English_Confidence_111.csv`, Row 2 — prompt "Say 'THANK YOU TEACHER!' clearly!"; correct answer bare `🙏` next to `No` / `Bye`. Fix: `Thank You 🙏`.
- `PP1-ENG-X.117_Underwater_Reef_Phonics_Bubble_117.csv`, Row 2 — prompt "Which bubble makes /f/ sound for Fish?"; correct answer bare `🐟` next to plain letters `A` / `B` (a letter-vs-picture mismatch, same class as #71).
- `PP1-ENG-X.118_PP1_English_Curriculum_Review_118.csv`, Row 2 — prompt "Which English skill did you master in PP1?"; correct answer is the completely generic `🔤` next to `Sleeping` / `Nothing`. This is exactly the known "tracing-lesson generic bare symbol, unsolvable/meaningless" bug, here in a milestone review lesson.
- `PP1-ENG-X.120_PP1_English_Grand_Champion_120.csv`, Row 2 — prompt "Tap the GOLDEN GRAND CHAMPION CROWN..."; `option_1`=`option_2`=`option_3`=`🏆` (all three identical). This is the exact known "Grand Master milestone, all 3 MC options identical bare 🏆" bug, confirmed present in this half's capstone lesson too.

Note the asymmetry: in files 65/67/69/87/89/91 the lesson's own `matching` question correctly labels its right-side values ("Ball J", "Shield H", "Pearl S", etc.), proving the lesson author knew the correct convention — only the `multiple_choice` question's correct answer was left bare. This looks like an oversight rather than a deliberate style choice, and should be an easy, low-risk fix (add the missing letter/word text to `option_1` in each listed row).

Minor variant of the same defect (a bare-symbol *distractor*, not the correct answer, but still inconsistent with its fully-labeled sibling):
- `PP1-ENG-X.78_Pre_Writing_Loop_Tracing_Master_78.csv`, Row 2 — `option_1`: `Wavy Line 〰️`, `option_2`: `📏` (bare, no "Straight Line" text), `option_3`: `Circle 🟡`.

Borderline/minor (image-only correct answer where the picture itself plausibly illustrates the action, but still inconsistent with the two text-only distractors):
- `PP1-ENG-X.95_Safari_Grammar_Verb_Quest_95.csv`, Row 2 — correct answer `🦁` vs `Sleeping` / `Sitting` (text).

### B. Duplicate matching right-side values — "Action" triplicate (matches known bug class c)

In five Grammar-Verb lessons, the `matching` question's three right-side values are all the literal string "Action," making the exercise trivially guessable/meaningless (any left item can be dropped on any "Action" slot and nothing distinguishes the three):

- `PP1-ENG-X.66_Circus_Grammar_Verb_Carnival_66.csv`, Row 4 — `target_word: Action`, `pair_1_right: Action`, `pair_2_right: Action`.
- `PP1-ENG-X.75_Grammar_Verb_Action_Showdown_75.csv`, Row 4 — same triple "Action".
- `PP1-ENG-X.88_Circus_Grammar_Verb_Carnival_88.csv`, Row 4 — same triple "Action".
- `PP1-ENG-X.95_Safari_Grammar_Verb_Quest_95.csv`, Row 4 — same triple "Action".
- `PP1-ENG-X.105_Grammar_Verb_Action_Mastery_105.csv`, Row 4 — same triple "Action".

Suggested fix: give each pair a distinct right-side label describing *what kind* of action, or simply drop the generic category and pair each verb with its own picture/synonym (the way the Noun and Opposite lessons correctly do with distinct "Person/Animal/Place" or "Cold/Small/Night" labels).

### C. Duplicate matching right-side values — bare coin emoji (matches known bug class c)

- `PP1-ENG-X.83_Pirate_Cove_Alphabet_Treasure_83.csv`, Row 4 — `target_word: Coin P 🪙` (labeled) but `pair_1_right: 🪙` and `pair_2_right: 🪙` are both bare and identical, for two different letters (Q and R). A child cannot tell which bare coin belongs to which letter. Fix: `Coin Q 🪙` / `Coin R 🪙`.

### D. Off-theme / unlabeled matching right side (not a literal duplicate, but equally unhelpful)

- `PP1-ENG-X.61_Pirate_Cove_Alphabet_Treasure_61.csv`, Row 4 — `target_word: 🪙` (bare, letter P), `pair_1_right: 🏴‍☠️` (flag, letter Q), `pair_2_right: 🦜` (parrot, letter R). None of the three right-side values says "coin" or shows the letter; they are three unrelated pirate icons, so the matching teaches no letter-recognition content at all.
- `PP1-ENG-X.64_Space_Alien_Sight_Word_Search_64.csv` and `PP1-ENG-X.86_Space_Alien_Sight_Word_Search_86.csv`, Row 4 — right-side values are the arbitrary placeholders "Alien 1" / "Alien 2" / "Alien 3", unrelated in meaning to the sight words (THE/AND/IS) being matched. Pedagogically empty pairing — any teacher reviewing this would ask what a child is actually supposed to learn from matching "THE" to "Alien 1".

### E. Inconsistent labeling within one lesson

- `PP1-ENG-X.108_Storybook_Moral_Lesson_Mastery_108.csv`, Row 4 — `pair_1_left: 🐔` is bare (no "Little Red Hen" text), while the sibling `pair_2_left: Gingerbread 🍪` does have text. Fix: `Little Red Hen 🐔`.

## 3. Design/consistency observations (not hard bugs, but worth flagging to a curriculum owner)

- **Near-duplicate lesson content across "reskin" pairs within this half.** Several X-series lessons that reuse the same base title (the engine appends only the lesson number) also reuse the *same* letters/words/pairs, meaning a child who completes the earlier lesson and later reaches its "mastery" counterpart is tested on identical content rather than progressing:
  - `PP1-ENG-X.59_Dinosaur_Phonics_Letter_A_to_Z_59.csv` and `PP1-ENG-X.81_Dinosaur_Phonics_Safari_81.csv` — both test Dinosaur/d/, Egg/e/, Stego/s/, nearly verbatim.
  - `PP1-ENG-X.61_Pirate_Cove_Alphabet_Treasure_61.csv` and `PP1-ENG-X.83_Pirate_Cove_Alphabet_Treasure_83.csv` — both test letters P, Q, R.
  - `PP1-ENG-X.63_Space_Rocket_Phonics_Launch_63.csv` and `PP1-ENG-X.85_Space_Rocket_Phonics_Launch_85.csv` — both test Rocket/r/, Moon/m/, Star/s/, essentially verbatim.
  - `PP1-ENG-X.64_Space_Alien_Sight_Word_Search_64.csv` and `PP1-ENG-X.86_Space_Alien_Sight_Word_Search_86.csv` — both test the identical sight-word set {THE, AND, IS}, just rotating which one is the MC focus.
  - `PP1-ENG-X.67_Superhero_Phonics_Letter_Shield_67.csv` and `PP1-ENG-X.89_Superhero_Phonics_Letter_Shield_89.csv` — both test letters {S, H, P}.
  - `PP1-ENG-X.69_Underwater_Mermaid_ABC_Reef_69.csv` and `PP1-ENG-X.91_Underwater_Mermaid_ABC_Reef_91.csv` — both test letters {M, S, F}.
  - `PP1-ENG-X.75_Grammar_Verb_Action_Showdown_75.csv` and `PP1-ENG-X.105_Grammar_Verb_Action_Mastery_105.csv` — both test Run/Jump/Sing verbatim.
  - `PP1-ENG-X.76_Grammar_Opposite_Pairs_Quest_76.csv` and `PP1-ENG-X.107_Grammar_Opposite_Pair_Mastery_107.csv` — both test the same three opposite pairs {Big-Small, Hot-Cold, Day-Night}.
  - `PP1-ENG-X.79_Uppercase_Lowercase_Match_Challenge_79.csv` and `PP1-ENG-X.110_Uppercase_Lowercase_Matching_110.csv` — both test A/a, B/b, C/c, verbatim identical.
  - `PP1-ENG-X.74_Grammar_Noun_Naming_Safari_74.csv` and `PP1-ENG-X.104_Grammar_Noun_Naming_Mastery_104.csv` — nearly identical (Teacher→Person, School→Place both repeated; only the animal example changes, Lion→Dog).
  This looks like the later-numbered lesson was template-copied from the earlier one without updating the word/letter pool. If "mastery"/"X-series tail" lessons are meant to extend coverage (new letters/words) rather than repeat it, this is worth a sweep across the whole curriculum, not just this book.
- Several lesson titles are redundant/awkward, e.g. "Safari Phonics Letter Safari 93" repeats "Safari" twice.
- The `matching` question's `target_count`/`target_word` columns are consistently reused to carry the *first* pair's left/right values (rather than an actual count), which is a deliberate (if non-obvious) schema reuse — consistent across all 60 files, not a bug.
- Every file in this half has exactly 3 questions (multiple_choice, speak_repeat, matching) — very formulaic/thin per lesson, consistent with the known pattern that X-series lessons are template-generated with minimal content variety.

## 4. Quality verdict

The "core" numbered content in this half is mechanically sound — no CSV comma-shift, no header/column corruption, no glyph corruption — but it inherits the same X-series reskin weaknesses documented in the first half of this book, and at meaningfully higher frequency: over a third of the 60 files (22) have a `multiple_choice` question whose correct answer is a bare, undescriptive emoji sitting next to fully-labeled text distractors, several of which directly contradict what the prompt asks for (a letter prompt answered with a picture, a "describe with a word" prompt answered with a picture); two files (the Pirate Cove coin lesson and the Grand Champion capstone) have all three options rendered as the identical bare symbol, making them unsolvable except by guessing; five Grammar-Verb lessons have a matching exercise whose three "correct" targets are all the literal word "Action", gutting the exercise's pedagogical value; and at least nine lesson pairs across this half appear to be near-verbatim content duplicates reusing the same letters/words under a different lesson number, meaning a child "progressing" through the curriculum is often being re-tested on material already mastered rather than taught anything new. None of these are present in the handful of truly distinct "core" lessons, confirming the brief's expectation that X-series reskins and tail-end milestone lessons are where the real defects concentrate — a Kenyan parent clicking through lessons 61, 65, 67, 69, 83, 87, 89, 91, 118, or 120 specifically would regularly see a child's only usable strategy be "tap the one with a picture on it," not learn the letter being taught.
