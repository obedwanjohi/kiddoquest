# Grade 3 English — Full Content Audit

**File audited:** `movie docs plus csvs/grade 3 english csv questions v3.csv`
**Audit date:** 2026-12-22
**Method:** Parsed with a throwaway PHP `fgetcsv()` script (not naive shell splitting), dumped to a flat per-row text file, and read start-to-finish in full — every row, in order. No sampling.

---

## 1. Coverage confirmation

- **Total rows:** 624 data rows + 1 header = 625 lines, matching the expected 624.
- **Field-count check:** 0 rows had a mismatched field count against the 19-column header — no CSV comma-shift corruption detected anywhere in the file.
- **Structure:** 78 missions × 8 rows each (5 `multiple_choice` → 1 `fill_in_blank` → 1 `matching` → 1 `multiple_choice`), perfectly regular throughout.
- **Asset filenames:** Every row's `prompt_image` and `prompt_audio` share the identical stem (`g3e_q#_m##`) — 0 mismatches across all 624 rows. Per the task scope, these were trusted to correspond to real files.
- **Unused columns:** `count_emoji_or_image`, `target_count`, and `target_word` are empty on all 624 rows — this book only uses `multiple_choice` / `fill_in_blank` / `matching` mechanics, no counting or dedicated spelling-match mechanic.
- Every row was read in full (not just prompts/answers) — I read all option text, all pair text, and all lesson titles for all 624 rows.

This file is markedly cleaner than the sibling books referenced in the audit brief: automated checks for (c) duplicate/identical MC options and (d) duplicate matching values across all 624 rows returned **zero hits** — no lesson in this book has a multiple-choice question with repeated option text, and no matching question has a value duplicated on either side.

---

## 2. Concrete bugs found

### Bug 1 — Factually backwards spelling hint ("Tomorrow")
- **Row 560**, lesson **Spelling Bee Level 3**, `matching`, prompt "Match the tricky words!"
- `pair_3_left: Tomorrow` → `pair_3_right: double r double m? no — one r two m`
- **Problem:** "Tomorrow" is spelled T-O-M-O-R-R-O-W — one **M**, two **R**'s. The hint says the opposite ("one r two m"). It's also written as a muttered self-correction ("double r double m? no —") rather than finished, kid-facing copy — it reads like an internal editing note that was never cleaned up, not something a Grade 3 narrator/Voice would say.
- **Suggested fix:** Replace with something clear and correct, e.g. `pair_3_right: one m, two r's`.
- Bonus: the neighboring pair in the same row, `pair_1_left: Because → pair_1_right: always after a`, is also unclear/truncated — it doesn't finish the thought (always *what* after "a"?). Worth rewriting alongside the fix above, e.g. `because: "au" not "ua"`.

### Bug 2 — Fill-in-the-blank template produces a misspelled word
- **Row 559**, lesson **Spelling Bee Level 3**, `fill_in_blank`
- `prompt: Spell W___dnesday — capital W`, `correct_answer: 2` → `option_2: ed`
- **Problem:** Filling the designated correct answer "ed" into the template gives **W-ed-dnesday = "Weddnesday"** (double D) — not "Wednesday". The template stem should be `W___nesday` (no leading "d"), so that "ed" + "nesday" correctly spells "Wednesday". As written, the one spelling question explicitly about the word "Wednesday" teaches a misspelling of it — doubly unfortunate since it's in the Spelling Bee lesson.
- **Suggested fix:** Change prompt to `Spell W___nesday — capital W` (drop the extra "d"), keeping `option_2: ed` as correct.

### Bug 3 — Stray leftover answer text inside the prompt
- **Row 615**, lesson **Year Review Grand Quiz**, `fill_in_blank`
- `prompt: The sun is bright — fact or ___? fact`
- **Problem:** The word "fact" is appended after the question mark — clearly a copy-paste leftover of the answer key bleeding into the question text shown to the child. This is the same "stray text" bug class already fixed elsewhere in this curriculum pipeline per project history.
- **Suggested fix:** `prompt: The sun is bright — fact or ___?`

### Bug 4 — Grammar error: wrong article ("a" vs "an")
- **Row 622**, lesson **Graduation: English Champion!**, `multiple_choice`, prompt "What did Leo hand you?"
- `option_4: A eraser`
- **Problem:** Should be "An eraser" (article before a vowel sound). Minor but notable because it's a grammar error inside an English-grammar app, in the graduation mission that's meant to be the triumphant finale.
- **Suggested fix:** `option_4: An eraser`

### Bug 5 — Incorrect/non-standard syllable count taught as fact
- **Row 82**, lesson **Multi-Syllable Decoding**, `multiple_choice`, prompt "Unforgettable has how many syllables?"
- `correct_answer: 1` → `option_1: 4` (with `option_4: 5` offered as a distractor)
- **Problem:** "Unforgettable" is standardly five syllables (un‑for‑get‑ta‑ble). The lesson marks "4" as correct and "5" as wrong — backwards from any dictionary or syllable-counter check a teacher/parent would do. The companion matching row in the same mission (**Row 88**) is self-consistent with this error — it chunks the word as `Un-for-get-able` (collapsing "ta" + "ble" into "able") and labels it "four beats" — so the mistake is baked into the lesson's own model, not just a stray wrong-answer key. A parent checking this against any outside source will find the taught answer is wrong.
- **Suggested fix:** Either correct the taught chunking to five syllables/beats (`Un-for-get-ta-ble`) and mark "5" as correct, or clarify the pedagogy is about rapid "chunking for decoding" rather than formal syllable count (if that's the intent, the prompt wording needs to say "chunks," not "syllables," since the two are being conflated).

---

## 3. Design / consistency observations (not hard bugs)

- **Lightly-recycled review questions.** Spaced-repetition across term "Celebration," "Assessment Challenge," and "Year Review Grand Quiz" missions is a reasonable design and mostly done well — most reused prompts (e.g. "Her heart is gold," "Because signals the…?," "Raining cats and dogs means?") get freshly reshuffled or reworded options on repeat. However, three recur as **byte-identical** repeats (same option text, same order, same correct index) rather than fresh shuffles:
  - "What does un mean?" — Row 34 (Prefixes lesson) and Row 370 (Assessment Challenge) are identical.
  - "What does pre mean?" — Row 42 (Prefixes lesson) and Row 610 (Year Review Grand Quiz) are identical.
  - "Past of go?" — Row 139 (Irregular Past Tense) and Row 611 (Year Review Grand Quiz) are identical.
  This isn't broken, but it's lower-effort than the rest of the book's review design and a child who remembers the exact question will coast through it without re-engaging. Consider reshuffling option order (as was done for the other repeated prompts) for consistency.
- **Ambiguous "how many" phrasing.** Row 49 ("How many prefixes have we learned?", Prefixes: pre- mis- in- lesson) marks "6" as correct, which only makes sense as a *cumulative* count across this lesson plus the earlier "un- re- dis-" lesson (3 + 3 = 6), not the 3 prefixes taught within this lesson alone (which is what the lesson's own four other questions focus on). A child answering based on "what did I just learn in this lesson" would reasonably pick "3" and be marked wrong. Consider rewording to "How many prefixes have we learned in total so far?" for clarity.
- **One soft example in a Fact/Opinion lesson.** Row 309 ("Mount Kenya is tall — fact or opinion?") is marked a pure Fact because height is measurable, but "tall" itself is a comparative/subjective-sounding adjective to an 8-year-old, which slightly undercuts the fact/opinion distinction being taught elsewhere in the same mission with cleaner examples (e.g. Row 307 "Kenya is in Africa"). A sharper example (e.g., "Mount Kenya is 5,199 metres high") would remove the ambiguity.
- **Consistently strong on cultural relevance.** The book leans well into Kenyan/East African context throughout — Kenya, Mount Kenya, ugali, chiefs, folktales ("The Tortoise and the Birds," "The Crocodile's Back," "The Clever Rabbit"), ugali-vs-food opinions, ran/went/brought irregular verbs taught with locally natural example sentences (goats, markets). The two tongue-twister/idiom references that are British-English in origin ("lorry," "advert") are already standard Kenyan English usage, not jarring foreign imports — no cultural red flags found.
- **Strong internal pedagogical scaffolding.** The curriculum repeatedly ties later lessons back to earlier vocabulary deliberately and correctly (e.g., "flock," "port," "went," "its/it's" reappear correctly in celebration/assessment/review missions with matching correct answers each time) — this is good spaced-repetition design, and the bulk of it is implemented well.
- No instances of class (a) bare-emoji answers, (c) duplicate MC options, or (d) duplicate matching values were found anywhere in this file — these defect classes, prevalent in sibling books, appear to have been avoided entirely in this one.

---

## 4. Overall quality verdict

Grade 3 English is the cleanest file encountered in this curriculum so far: all 624 rows are structurally sound (no comma-shift, no asset-name mismatches, no empty-answer bugs), none of the systemic defect classes that plagued sibling books (bare-emoji answers, duplicated MC options, duplicated matching pairs) appear anywhere, and the content itself is age-appropriate, consistently tied to Kenyan CBC context, and builds coherently from Term 1 word-building through Term 2 writing/reading strategies to Term 3 oral/library/figurative-language work and a satisfying graduation arc. The problems that do exist are narrow and fixable: two concrete content errors in the Spelling Bee lesson (a backwards spelling hint for "tomorrow" and a fill-in-the-blank template that literally misspells "Wednesday" when correctly answered), one leftover answer fragment bleeding into a prompt, one minor article (a/an) grammar slip, one syllable-count fact that's taught backwards from the dictionary answer, and a small number of exactly-recycled review questions that could use a reshuffle. None of these are launch-blocking, but all five numbered bugs above are worth fixing before this reaches a classroom, since two of them sit inside the Spelling Bee lesson itself and would visibly undermine the app's credibility with a parent checking the child's work.
