# KIDDOQUEST — GRADES 1-3 UI/UX DESIGN SPECIFICATION
For: AI Developer (implementation guide) · Status: LOCKED DESIGN · Date: 2026-10-19

## PURPOSE
This document specifies ALL user interface changes needed to support Grades 1-3 content (ages 6-9).
The current app was designed for Playgroup-PP2 (ages 3-6) with short text and simple interactions.
Grades 1-3 require: longer text, reading passages, word problems, sentence ordering, and more complex visuals.

**CRITICAL RULE: All changes are ADDITIVE. Existing Playgroup-PP2 rendering must not change at all.
The app auto-detects text length and picks the right layout automatically.**

---

## 1. SMART LAYOUT ENGINE (Auto-Detect)

### 1.1 What it does
Before rendering any question, the engine measures the LONGEST option text and the PROMPT length,
then selects the appropriate layout.

### 1.2 Detection logic (JavaScript)
```javascript
function detectLayout(question) {
  const maxOptionLength = Math.max(
    ...question.options.map(o => (o.text || '').length)
  );
  const promptLength = (question.prompt || '').length;

  // Option layout
  if (maxOptionLength <= 15) {
    return 'square';      // Current 2×2 grid (Kahoot style)
  } else if (maxOptionLength <= 60) {
    return 'bars';        // NEW: Full-width horizontal bars
  } else {
    return 'cards';       // NEW: Numbered scrollable cards
  }
}

function detectPromptMode(question) {
  const promptLength = (question.prompt || '').length;
  if (promptLength <= 120) {
    return 'inline';      // Current behavior — show above options
  } else {
    return 'scroll';      // NEW: Scrollable prompt card
  }
}
```

### 1.3 Font size auto-scaling
```javascript
function getFontSize(optionLength) {
  if (optionLength <= 15) return '32px';   // Current — big bold
  if (optionLength <= 40) return '24px';   // Medium — still readable
  if (optionLength <= 80) return '20px';   // Normal — for sentences
  return '18px';                            // Small — for paragraphs (Grade 3)
}
```

---

## 2. LAYOUT: SQUARE GRID (EXISTING — no changes)

**Triggers when:** longest option ≤ 15 characters

```
┌─────────────────────────────────┐
│                                 │
│    What is 3 + 4?              │  ← inline prompt
│                                 │
│  ┌─────────┐  ┌─────────┐     │
│  │  32px   │  │  32px   │     │  ← 2×2 grid
│  │    7    │  │    6    │     │
│  └─────────┘  └─────────┘     │
│  ┌─────────┐  ┌─────────┐     │
│  │    8    │  │    5    │     │
│  └─────────┘  └─────────┘     │
│                                 │
└─────────────────────────────────┘
```

**CSS classes:** `.layout-square`, `.square-btn` (already exist)
**Used by:** Playgroup-PP2, Grade 1 simple questions

---

## 3. LAYOUT: HORIZONTAL BARS (NEW)

**Triggers when:** longest option is 16–60 characters

```
┌─────────────────────────────────┐
│                                 │
│  Which sentence is correct?    │  ← inline prompt
│                                 │
│  ┌─────────────────────────┐   │
│  │ The cat sat on the mat. │   │  ← full-width bar
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │ The mat sat on the cat. │   │  ← full-width bar
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │ On the mat sat the cat. │   │
│  └─────────────────────────┘   │
│                                 │
│  ┌─────────────────────────┐   │
│  │ Cat the on mat sat.     │   │
│  └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘
```

**Design specs:**
- Each bar is FULL-WIDTH (100% of container minus padding)
- Bars are STACKED VERTICALLY with 12px gap
- Font: 24px bold, left-aligned
- Each bar has a colored LEFT BORDER (4px): green/blue/red/yellow (cycling)
- Tap anywhere on the bar to select
- Selected bar: background fills with the border color, text goes white
- Correct: green fill + ✓ icon appears on right
- Wrong: red shake + ✗ icon

**New CSS classes needed:**
```css
.layout-bars { display: flex; flex-direction: column; gap: 12px; }
.option-bar {
  width: 100%;
  padding: 16px 20px;
  border-radius: 12px;
  border-left: 4px solid var(--bar-color);
  background: #f8f9fa;
  font-size: 24px;
  font-weight: 700;
  text-align: left;
  transition: all 0.2s ease;
}
.option-bar.selected {
  background: var(--bar-color);
  color: white;
}
```

**New blade template** (or modification to multiple_choice.blade.php):
```html
<!-- Add this as a new conditional block -->
<template x-if="layoutMode === 'bars'">
  <div class="layout-bars">
    <template x-for="(option, i) in currentQuestion.options" :key="option.id">
      <button class="option-bar" :class="'color-' + (i % 4)"
        @click="selectOption(i)">
        <span x-text="option.text"></span>
      </button>
    </template>
  </div>
</template>
```

---

## 4. LAYOUT: NUMBERED SCROLL CARDS (NEW)

**Triggers when:** longest option > 60 characters

```
┌─────────────────────────────────┐
│ ┌─────────────────────────────┐ │
│ │ 📖 Sarah has 15 mangoes.   │ │  ← scrollable prompt card
│ │ She gives 7 to her friend. │ │     (see section 5)
│ │ How many left?             │ │
│ └─────────────────────────────┘ │
│                                 │
│  ┌─────────────────────────┐   │
│  │ ①  8 mangoes            │   │  ← numbered card
│  └─────────────────────────┘   │
│  ┌─────────────────────────┐   │
│  │ ②  22 mangoes           │   │
│  └─────────────────────────┘   │
│  ┌─────────────────────────┐   │
│  │ ③  7 mangoes            │   │
│  └─────────────────────────┘   │
│  ┌─────────────────────────┐   │
│  │ ④  15 mangoes           │   │
│  └─────────────────────────┘   │
│                                 │
└─────────────────────────────────┘
```

**Design specs:**
- Same as Horizontal Bars but with NUMBER BADGES (①②③④)
- Font: 20px (slightly smaller for longer text)
- Cards can SCROLL if there are more than 4 options
- Number badge: 28px circle, colored background, white number
- Everything else identical to Bars layout

**CSS addition:**
```css
.option-card-numbered { display: flex; align-items: center; gap: 12px; }
.number-badge {
  min-width: 28px; height: 28px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 16px; font-weight: 800; color: white;
  background: var(--bar-color);
  flex-shrink: 0;
}
```

---

## 5. SCROLLABLE PROMPT CARD (NEW)

**Triggers when:** prompt length > 120 characters

```
┌─────────────────────────────────┐
│ ┌─────────────────────────────┐ │
│ │ 📖 PROBLEM                  │ │  ← prompt card header
│ │                             │ │
│ │ Sarah has 15 mangoes.      │ │  ← scrollable body
│ │ She gives 7 to her friend. │ │
│ │ How many mangoes does      │ │
│ │ Sarah have left?           │ │
│ │                             │ │
│ │ (scroll if needed)          │ │
│ └─────────────────────────────┘ │
│                                 │
│  [Options appear below]         │
│                                 │
└─────────────────────────────────┘
```

**Design specs:**
- Card with light background (#f0f4f8), rounded corners (16px)
- 📖 icon + "PROBLEM" or "READ" label at top (small, 14px, uppercase)
- Body text: 18-20px, line-height 1.5
- Max height: 40% of screen (scrollable if longer)
- Subtle bottom shadow to indicate scrollability
- Smooth fade at bottom edge when scrollable

**CSS:**
```css
.prompt-card {
  background: #f0f4f8;
  border-radius: 16px;
  padding: 16px 20px;
  max-height: 40vh;
  overflow-y: auto;
  position: relative;
  margin-bottom: 16px;
}
.prompt-card-header {
  font-size: 14px;
  font-weight: 600;
  text-transform: uppercase;
  color: #6c757d;
  margin-bottom: 8px;
}
.prompt-card-body {
  font-size: 20px;
  line-height: 1.5;
  color: #333;
}
```

---

## 6. READING PASSAGE MODE (NEW — for Grade 2-3 comprehension)

### What it is
A dedicated screen that shows a reading passage before the questions. The child reads
(or has Leo read to them), then taps "I'm Ready" to proceed to the questions.

### How it triggers
When a mission has `scoring_config.reading_passage` set, the engine shows the passage
screen BEFORE the first question of that mission.

### Screen layout
```
┌─────────────────────────────────┐
│ ┌─────────────────────────────┐ │
│ │ 📖 Reading Time!            │ │
│ │                             │ │
│ │ Once there was a little    │ │  ← passage text
│ │ girl named Amina who       │ │    (scrollable)
│ │ lived in a village near    │ │
│ │ the mountains. Every       │ │
│ │ morning she walked to      │ │
│ │ school with her brother.  │ │
│ │ They passed a big mango   │ │
│ │ tree where birds sang.   │ │
│ │                             │ │
│ │ One day, Amina found a    │ │
│ │ small bird with a broken  │ │
│ │ wing...                    │ │
│ │                             │ │
│ └─────────────────────────────┘ │
│                                 │
│      ┌───────────────┐         │
│      │ I'm Ready! ✅ │         │  ← large green button
│      └───────────────┘         │
│                                 │
│  🔊 Tap 🔊 to hear Leo read    │  ← optional audio button
│                                 │
└─────────────────────────────────┘
```

### Design specs
- Full-screen reading card
- Passage text: 20px, line-height 1.6, comfortable reading
- Scrollable if passage > 1 screen
- "I'm Ready" button: large (60px height), green, centered, always visible (sticky bottom)
- Optional 🔊 button: top-right corner, taps to play Leo's audio narration of the passage
- No timer (let kids read at their own pace)
- After tapping "I'm Ready" → normal question flow begins

### Data structure
```json
{
  "scoring_config": {
    "reading_passage": {
      "title": "Amina and the Little Bird",
      "text": "Once there was a little girl named Amina...",
      "audio_url": "passage_amina_bird.mp3"
    }
  }
}
```

### New file needed
`resources/views/kids/mission/types/reading_passage.blade.php`

---

## 7. SEQUENTIAL TAP-TO-PLACE (NEW — for drag_sequence)

### What it replaces
The current drag-and-drop interaction for `drag_sequence` questions.

### How it works
Instead of dragging cards into slots, the child TAPS cards in order:
1. Leo asks "What happened FIRST?"
2. Cards are displayed in shuffled order (vertical stack)
3. Child TAPS the card they think is first
4. ✅ If correct: card animates to the top, gets a green ①, Leo says "Great!"
5. Leo asks "What happened NEXT?"
6. Child taps the next card
7. Wrong tap → gentle shake, Leo says "Try again!"
8. Continue until all cards are placed
9. When complete → confetti + Leo cheers

### Screen layout
```
┌─────────────────────────────────┐
│                                 │
│  🦁 "What happened FIRST?"    │  ← Leo's prompt
│                                 │
│  ┌───────────────────────┐    │
│  │ ✅ ① 🚢 Noah built    │    │  ← placed (locked)
│  │       a big boat      │    │
│  └───────────────────────┘    │
│                                 │
│  🦁 "What happened NEXT?"     │  ← Leo's next prompt
│                                 │
│  ┌───────────────────────┐    │
│  │    🐘 Animals came    │    │  ← tap to place
│  │    two by two         │    │
│  ├───────────────────────┤    │
│  │    🌧️ Rain fell       │    │  ← tap to place
│  │    for many days      │    │
│  ├───────────────────────┤    │
│  │    🌈 Rainbow         │    │  ← tap to place
│  │    appeared           │    │
│  └───────────────────────┘    │
│                                 │
│         [Start Over]           │  ← reset button
│                                 │
└─────────────────────────────────┘
```

### For SHORT items (words, numbers)
```
┌─────────────────────────────────┐
│                                 │
│  🦁 "Tap the words in order   │
│      to make a sentence!"     │
│                                 │
│  ✅ ① the  ✅ ② cat  ✅ ③ sat │  ← placed
│                                 │
│  ┌────┐ ┌────┐ ┌────┐        │
│  │ mat │ │ on │ │the │        │  ← remaining words
│  └────┘ └────┘ └────┘        │
│                                 │
│         [Start Over]           │
│                                 │
└─────────────────────────────────┘
```

### Design specs
- Cards displayed as vertical stack (full-width) for LONG items
- Cards displayed as horizontal chips for SHORT items
- Each tap validates IMMEDIATELY (no "check" button)
- Correct tap: card animates up, locks, gets numbered badge
- Wrong tap: shake animation + Leo audio "Try again!"
- Leo's prompt updates after each correct placement
- [Start Over] button available at bottom
- Confetti + celebration when all placed

### Implementation notes
- Modify `drag_sequence.blade.php` to add tap-to-place mode
- Modify `quiz-engine.js`:
  - Add `seqPlaced: []` array
  - Add `seqExpected: 0` counter
  - `tapSequenceCard(index)` method: validates if this card is the next expected
  - If correct: push to `seqPlaced`, increment `seqExpected`, play Leo audio
  - If wrong: shake, play "try again" audio
  - When `seqPlaced.length === totalCards`: show confetti, mark correct
- CSS: `.seq-card-tappable`, `.seq-card-placed`, `.seq-number-badge`, `.seq-chip`

---

## 8. ENHANCED FILL-IN-BLANK (MODIFIED)

### Current (PP2)
```
┌─────────────────────────────────┐
│                                 │
│       C _ T                     │  ← letter blank
│                                 │
│  ┌────┐  ┌────┐  ┌────┐      │
│  │ A  │  │ O  │  │ U  │      │  ← letter options
│  └────┘  └────┘  └────┘      │
│                                 │
└─────────────────────────────────┘
```

### Grade 1-3 version
```
┌─────────────────────────────────┐
│                                 │
│  The cat sat ___ the mat.      │  ← word blank
│       ^^^^^^^^                  │
│                                 │
│  ┌──────────┐ ┌──────────┐    │
│  │   on     │ │   in     │    │  ← word options
│  └──────────┘ └──────────┘    │
│  ┌──────────┐ ┌──────────┐    │
│  │  under   │ │   at     │    │
│  └──────────┘ └──────────┘    │
│                                 │
└─────────────────────────────────┘
```

### Design changes
- Blank display: instead of showing `C _ T` in monospace, show the sentence with
  a HIGHLIGHTED BLANK (yellow underline, wider than a letter)
- Options: WORD-SIZED buttons instead of single letters
- Font: 24px for the sentence, 24px for options
- Blank auto-sizes to fit the correct answer's length

### CSS addition:
```css
.blank-word {
  display: inline-block;
  min-width: 60px;
  border-bottom: 3px solid #ffc107;
  background: #fff9c4;
  padding: 0 8px;
  margin: 0 2px;
  border-radius: 4px 4px 0 0;
}
.blank-word.filled {
  background: #c8e6c9;
  border-bottom-color: #4caf50;
}
```

---

## 9. AUDIO PROMPTS FOR SEQUENTIAL TAP

Each sequential tap question needs audio clips:
- "What happened first?" → `seq_first.mp3`
- "What happened next?" → `seq_next.mp3`
- "What happened then?" → `seq_then.mp3`
- "What happened last?" → `seq_last.mp3`
- "Great job!" → `seq_correct.mp3`
- "Try again!" → `seq_wrong.mp3`

These are generated via the Fish Audio pipeline and stored as static files.
The quiz engine plays them at the appropriate moments.

---

## 10. RESPONSIVE BREAKPOINTS

All new layouts must work on:
- Phone portrait (360px width) — minimum
- Phone landscape (640px width)
- Tablet portrait (768px width) — target
- Tablet landscape (1024px width)

| Layout | Phone Portrait | Tablet |
|---|---|---|
| Square Grid | 2×1 (stacked) | 2×2 grid |
| Horizontal Bars | Full-width, 20px font | Full-width, 24px font |
| Numbered Cards | Full-width, 18px font | Full-width, 20px font |
| Reading Passage | Full-screen | Centered 80% width |
| Sequence (long) | Vertical stack | Vertical stack (wider) |
| Sequence (short) | Horizontal wrap | Horizontal in one row |

---

## 11. FILE CHANGE SUMMARY

| File | Action | Lines (est.) |
|---|---|---|
| `multiple_choice.blade.php` | Add bars/cards conditional | +50 |
| `quiz-engine.js` | Add layout detection + tap-sequence | +80 |
| `drag_sequence.blade.php` | Add tap-to-place mode | +60 |
| `fill_blank.blade.php` | Add word-blank display | +30 |
| **NEW** `reading_passage.blade.php` | Reading passage screen | +80 |
| `kids/mission.css` (or new file) | All new styles | +120 |
| `QuestionBankCsvImporter.php` | No changes needed | 0 |
| **TOTAL** | | **~420 lines** |

---

## 12. BACKWARD COMPATIBILITY CHECKLIST

- [ ] Playgroup-PP2 rendering unchanged (test all 9 subjects)
- [ ] Short MC still shows 2×2 grid
- [ ] Short fill-in-blank still shows letter blanks
- [ ] Count-and-tap grid unchanged
- [ ] Pattern completion unchanged
- [ ] Matching (text pairs) unchanged
- [ ] Sorting (bins) unchanged
- [ ] All existing CSV imports work without modification
- [ ] No new CSV columns needed
- [ ] No new database migrations needed
- [ ] No new API endpoints needed

**The 19-column CSV format is UNCHANGED. All layout switching is 100% automatic based on content.**
