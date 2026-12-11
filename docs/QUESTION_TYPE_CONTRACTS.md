# Question Type Contracts — how each `quiz_type` must be seeded

Reverse-engineered from `public/js/kid/quiz-engine.js` + `resources/views/kids/mission/types/*.blade.php`
after the Dec 2026 Playgroup Math pilot shipped broken `matching` questions. CSV authors and anyone
writing a `QuestionOption` row by hand must follow these exactly — the frontend has no validation and
fails silently (wrong/empty rendering, no console error) if the shape is off.

Every type reads `currentQuestion.options`, each mapped from `QuestionOption` as:
`{ id, text: text_value, image: image_url, audio: audio_url, is_correct, content_type, match_key }`.

## multiple_choice / tap_answer / listen_choose
One `QuestionOption` per choice (usually 3-4), `is_correct` on exactly one.
- If **none** of the options have an image → square text-button layout.
- If **any** option has an image → vertical card layout, image shown, text ignored for that card.
Nothing else needed. `content_type`/`match_key` unused.

## true_false
Exactly 2 options, text containing "true/yes" or "false/no" (case-insensitive substring match
picks the 👍/👎 icon) — `is_correct` marks the right one.

## fill_blank
Same rendering as multiple_choice (reuses the exact same template). Options are the letter/word
choices; `is_correct` on the right one.

## matching (QT-03)
Two supported conventions — pick ONE per question, don't mix:

**A. Paired-rows (use this for image-to-image, image-to-text, or text-to-text pairs — the only
convention that can show a real image on BOTH sides, fixed Dec 2026):**
- **Two `QuestionOption` rows per pair** — one `content_type: 'left'`, one `content_type: 'right'`.
- Both share the same `match_key` (any shared string works, e.g. `"pair_1"`, `"pair_2"`...).
- Each side keeps its own `text` and/or `image` independently — this is how "match the identical
  image" (left = photo of a red ball, right = the same photo again) actually renders correctly.
- For Playgroup (pre-literate children): keep `text` to single digits/letters only if used at all
  (e.g. "1", "A") — never full words; prefer `image` on both sides.

**B. Single-row-per-pair (legacy — text-label convention, right side can NEVER show an image):**
- One `QuestionOption` per pair, no `content_type` set.
- `match_key` = a single string **`"<left label> <right label>"`** (e.g. `"🐶 Puppy"`) — the engine
  strips the left label as a prefix to derive the right-side display text.
- Only use this when the right side is genuinely a short text/emoji label, never a real image.
- If NO option has `match_key` at all, it falls back further to splitting by `is_correct`
  (false→left, true→right) — a weaker convention; avoid relying on it for new content.

## drag_sort (QT-04) — "sort items into buckets"
**This is the correct type for "sort by color/size into bins", not `matching`.**
One `QuestionOption` **per item** (not per pair):
- `text` or `image` = the item's own content.
- `match_key` = the **category/bucket name as plain text** (e.g. `"🔴 Red Bin"`) — this is always
  text, never an image; the bucket header renders `match_key` as text, so a photo of a bin doesn't
  work as the category, only a short label does.
- Categories shown = unique `match_key` values across all options (or `metadata.buckets[].name` if
  provided — an array of `{name}` objects, checked first).
- Multiple items can share the same `match_key` (e.g. two different red things both → "🔴 Red Bin").

## drag_sequence (QT-05) — "put in the right order"
One `QuestionOption` **per card**, in the CORRECT final order (sort_order/row order in the CSV =
the correct sequence position — there is no separate "correct index" field). The tray shuffles them
for display; `text`/`image` supported per card.

## pattern / complete_pattern (QT-10)
`currentQuestion.image` = the pattern strip image (shows the sequence with a "?" gap).
Options (image or text) are the choices for what fills the gap; `is_correct` on the right one.
`getCorrectAnswerImage()`/`getCorrectAnswerText()` (shown after answering) pull from the correct
option's `image`/`text`.

## count_objects / count-objects (QT-09)
Needs `scoring_config.target_count` (or legacy `.count`) — this sizes the tappable-item grid, NOT
the options. `scoring_config.emoji` or `scoring_config.image_url` is the repeated tappable icon.
Options (usually the numbers 1-4) are separate — `is_correct` on the right count.

## speak_repeat / speak-repeat (QT-07)
`currentQuestion.image` or `options[0].image` = the picture shown; `options[0].text` = the target
word (spoken, not tapped — no multi-option choice here, just one target).

## tracing (QT-12)
`currentQuestion.image` (if set) is used as the canvas background trace guide. `metadata.character`
(the literal letter/number/shape to trace) drives the actual stroke-matching logic elsewhere.

---

**Known importer bug (fixed Dec 2026):** `QuestionBankCsvImporter::resolveMediaUrl()` queried a
column (`media.original_filename`) that doesn't exist — every row whose media wasn't already a
registered `Media` row threw, got swallowed by the per-row try/catch, and `import()` still reported
`success:true` with 0 questions imported. Always check a newly-seeded bank's actual
`questions()->count()` (e.g. via `/debug-seed`) after seeding — don't trust the seeder's own success
message alone.
