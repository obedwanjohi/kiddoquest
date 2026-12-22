# Playgroup English — Audit, Half 1 (files 1–55 of 110)

Scope: `database/csv_imports/play_group_english`, sorted positions 1–55 (PG-ENG-1.1.1 through PG-ENG-3.2.55). Every row of every file in this range was read in full via the `Read` tool (raw CSV, not fgetcsv-rendered, but none of these 55 files contain any quoted fields — verified with `grep -c '"'` across the whole range, zero hits — so naive comma counting is safe here and was cross-checked with an `awk -F',' 'NF!=19'` field-count pass per file). No files were edited; no git commands were run.

## 1. Coverage confirmation

All 55 files in sorted positions 1–55 were opened and read completely, row by row:

- PG-ENG-1.1.1 through 1.1.6 (6 files) — classroom actions
- PG-ENG-1.2.7 through 1.2.10 (4 files) — greetings
- PG-ENG-1.3.11 through 1.3.36 (26 files) — Letter A–Z phonics
- PG-ENG-2.1.37 through 2.1.40 (4 files) — body/senses/family/feelings
- PG-ENG-2.2.41 through 2.2.44 (4 files) — animals
- PG-ENG-2.3.45 through 2.3.50 (6 files) — fruit/veg/toys/school/clothes + "Vocabulary Safari Master" milestone
- PG-ENG-3.1.51 through 3.1.54 (4 files) — Rhyme Time
- PG-ENG-3.2.55 (1 file) — Twinkle Twinkle Little Star

Total = 55 files, matching the assigned range. Remaining 56–110 are out of scope for this pass.

## 2. Concrete bugs found

### Bug A — PG-ENG-1.3.17_Letter_G_Giraffe_Goat.csv (known bug, re-confirmed still present)
Filename promises "Giraffe/Goat" but every row teaches the word **"Girl"**, not Giraffe or Goat:
- Row 2: `lesson_title` = "Letter G Girl"; prompt = "...G G G - /g/ /g/ /g/ - Girl Girl?"
- Rows 2–9: `prompt_image`/`correct_answer` all reference `girl_g.webp` / "Girl"
- Row 9 (spelling): `target_word` = "girl"

No Giraffe or Goat content appears anywhere in the file. This matches the previously documented defect exactly — it has not been fixed. Suggested fix: either rename the file/lesson_title to "Letter G Girl" (and update any curriculum-map reference to it), or replace the content with actual Giraffe/Goat material to match the filename. Given 17 other letter files in this range use a real matching animal/object pair, the cheaper fix is almost certainly to rebuild this file's content around Giraffe and Goat (both valid /g/ words) rather than rename it, since "Giraffe" and "Goat" are more Kenya-relevant/safari-appropriate than "Girl" for a phonics slot.

### Bug B — Duplicate matching pairs make the "Match rhyming words!" question unsolvable/ambiguous in 4 consecutive Rhyme Time files
This is a new instance of the documented class-(d) defect ("duplicate matching right-side/left-side values"), and notably it is in **core-numbered** lessons, not X-series reskins — breaking the pattern seen in every sibling book so far.

- **PG-ENG-3.1.51_Rhyme_Time_Cat_Hat.csv**, row 7 (`matching`, prompt "Match rhyming words!"):
  `pair_1_left=Cat, pair_1_right=Hat | pair_2_left=Mat, pair_2_right=Bat | pair_3_left=Rat, pair_3_right=Hat`
  Right side has "Hat" twice (pairs 1 and 3). Two different left words (Cat, Rat) are each "correct" against an identical right-side tile, so the matching board has two indistinguishable "Hat" tiles and no way to tell which one is meant for Cat vs. Rat.

- **PG-ENG-3.1.52_Rhyme_Time_Dog_Frog.csv**, row 7:
  `pair_1_left=Dog, pair_1_right=Frog | pair_2_left=Frog, pair_2_right=Log | pair_3_left=Dog, pair_3_right=Log`
  Left side has "Dog" twice (pairs 1 and 3), each needing a *different* correct right-side answer (Frog vs. Log). A child sees two identical "Dog" tiles and cannot know which one must connect to "Frog" and which to "Log" — the question is mechanically ambiguous/unsolvable by design, only solvable by guessing.

- **PG-ENG-3.1.53_Rhyme_Time_Sun_Fun.csv**, row 7:
  `pair_1_left=Sun, pair_1_right=Fun | pair_2_left=Fun, pair_2_right=Run | pair_3_left=Sun, pair_3_right=Run`
  Same bug: "Sun" appears as a left value twice, needing two different right answers (Fun vs. Run).

- **PG-ENG-3.1.54_Rhyme_Time_Star_Car.csv**, row 7:
  `pair_1_left=Star, pair_1_right=Car | pair_2_left=Car, pair_2_right=Jar | pair_3_left=Star, pair_3_right=Jar`
  Same bug: "Star" appears as a left value twice, needing two different right answers (Car vs. Jar).

All four files' *second* matching question (row 8, "Match rhymes to pictures!") is fine — words are correctly paired 1:1 to unique image filenames in every case. Only the word-to-word rhyme-chain matching question (row 7) is broken, in all four files, because the content designer chained three rhyming words (e.g. cat/mat/rat all →-at) into a 3-pair matching grid, which inherently produces a repeated value on one side.

Suggested fix: redesign row 7 in each of these four files so the three pairs use six genuinely distinct words, e.g. for 52: `Dog→Frog, Frog→Log, Log→Dog` is still circular/reusing values — better to pick three independent rhyme families (e.g. `Dog→Frog`, `Cat→Hat`, `Sun→Fun`) so every one of the six left/right slots is a unique string, or drop this question type in favor of the picture-matching version that already works.

## 3. Design / consistency observations (non-blocking)

- **Title/content drift, lesser case** — PG-ENG-1.3.20_Letter_J_Jug_Jelly.csv: the file's only dedicated, illustrated J-word (the one used for both the "starts with J" multiple-choice question and the spelling exercise) is **"Juice"**, not "Jug". "Jug" appears only once, as an incidental item inside a sorting bucket (row 6), with no multiple-choice question or spelling exercise built around it. Jelly is taught properly (row 4). This is a milder version of the Letter-G bug class — the filename/title over-promises relative to what is actually drilled. Worth a title fix ("Letter J — Juice & Jelly") or adding a dedicated Jug question, but it does not make any question wrong or unsolvable, so it is reported as a lesser-severity instance of the same class rather than a hard bug.
- **Format shift mid-book, not itself a bug**: files 1.1.1–1.3.19 and 3.1.51–3.2.55 use an older template — plain-text options, generic `audio_qN.mp3` filenames, `matching` question type for pairing. Files 1.3.20–2.3.50 use a newer template — emoji-prefixed option text, lesson-specific audio filenames (`pg_eng_mNN_qN_prompt.mp3`), and a `sorting` question type (into two labeled buckets) used in place of `matching`. Both templates import and display correctly; this is a style/maintainability inconsistency to be aware of, not a functional defect.
- **Harmless trailing comma**: every `multiple_choice` row in the newer-template files (1.3.20 through 2.3.50) has one extra trailing comma, producing 20 comma-delimited fields against a 19-column header. Verified against `app/Services/QuestionBankCsvImporter.php` (lines ~99–109): the importer walks `$header` by index and reads `$row[$index]`, so the 20th (empty) field is simply never touched — no data corruption, no shifted columns. Purely a cosmetic/hygiene nit, safe to leave or clean up at leisure.
- **Reused "speak" icon as a content image in matching pairs**: PG-ENG-1.1.6_Open_and_Close.csv row 9 pairs `Close → speak_close_box.webp` (a "say this out loud" prompt icon) instead of an image that actually depicts something closed; PG-ENG-3.2.55_Twinkle_Twinkle_Little_Star.csv row 8 similarly pairs `Sky → speak_diamond_sky.webp`. Not wrong exactly (something does render), but it's the wrong kind of image for a picture-matching exercise aimed at pre-readers, and a reviewer should check whether the artwork actually reads as "closed"/"sky" rather than as a generic narration icon.
- **Ambiguous/abstract matching pairs for a 3–5-year-old**: PG-ENG-1.1.5_Stand_Up_Sit_Down.csv row 8 pairs `Clap Hands → Sound` (vague — "Sound" isn't a concrete match for "Clap Hands" the way the other two pairs in the same question are image-based); row 9 pairs `Stop → Still`, introducing the untaught word "Stop" into a lesson that only teaches "Stand Up" and "Sit Down." Neither breaks the mechanic, but a parent/teacher would find them confusing filler compared to the rest of the question.
- **Untaught vocabulary creeping into a matching question**: PG-ENG-3.2.55 row 7 pairs `Diamond → Sky` and row 8 introduces `Moon → Night`, even though the lesson's only taught noun is "Star" — Moon is never introduced in any multiple_choice/speak_repeat row. Minor scope mismatch, not a hard error.
- **No bare-emoji answers found** in this range (checked specifically per known class-(a) defect): every multiple_choice/sorting option across all 55 files pairs an emoji with a descriptive word (e.g. "🦓 Stripy Zebra", "🔤 J"), and the older-template files use plain words with no emoji at all. Clean.
- **No comma-shift found** (class-b): no file in this range contains a quoted CSV field, so there is no unquoted-comma risk; field-count audit confirms every row maps cleanly to the 19-column header (modulo the harmless trailing-comma note above).
- **No duplicate milestone options found** (class-c): PG-ENG-2.3.50_Vocabulary_Safari_Master.csv (the one milestone/review lesson in this half) was checked question-by-question — every multiple_choice option set is four distinct values. Clean.
- **Letter lessons A–Z (11–36, minus G)**: all 25 remaining letter files were checked specifically for the spelling/phonics mismatch class (target_word vs. prompt_image vs. prompt_audio vs. taught vocabulary) — all are internally consistent and match their own filenames/titles (Apple/Ant, Ball/Bear, Cat/Car, Dog/Duck, Egg/Elephant, Fish/Frog, Hat/House, Igloo/Insect, Kite/Kangaroo, Lion/Leaf, Monkey/Moon, Nest/Net, Owl/Orange, Pen/Pig, Queen/Quill, Rose/Ring, Sun/Star, Tree/Turtle, Umbrella/Urn, Van/Vase, Water/Wheel, Xylophone/X-Ray, Yo-Yo/Yak, Zebra/Zoo). Only G (Bug A above) and, to a lesser degree, J (observation above) deviate.
- The "core numbered lessons are clean, X-series has the bugs" pattern from sibling books does **not** hold cleanly here: PG-ENG-3.1.51–54 are core-numbered Rhyme Time lessons (no X-series tag) and still contain the duplicate-matching defect (Bug B). Future audits of this book's second half should not assume core-numbered lessons are safe to skim.

## 4. Quality verdict

This half of the Playgroup English book is in noticeably better shape than the defect-density the known-bugs list implies: of 55 fully-read files, only one (Letter G) carries a confirmed title/content mismatch, one more (Letter J) carries a milder version of the same issue, and four Rhyme Time files share a single repeated design mistake (reusing a rhyme-chain word on one side of a 3-pair matching grid) that makes that one question per file a coin-flip rather than a real test of rhyming — everything else across 55 files, roughly 370+ individual question rows, is accurate, age-appropriate, and mechanically sound, with no bare-emoji answers, no comma-shift corruption, and no duplicate milestone options anywhere in this range. A Kenyan parent or teacher previewing this half would be comfortable with it overall, but should ask for the Letter G lesson to be rebuilt around a real Giraffe/Goat (or renamed), and for the four Rhyme Time "match rhyming words" grids to be rebuilt with six non-repeating words before shipping, since right now a child can pass that one question in each of those four lessons purely by luck.
