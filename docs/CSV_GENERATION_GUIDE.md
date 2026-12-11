# 📘 KiddoQuest — Master Mission CSV Generation Guide

This guide provides instructions and rules for generating standardized interactive question CSV files for **KiddoQuest Early Childhood Development (ECD)** missions across **Playgroup**, **PP1**, and **PP2**.

---

## 📁 Source Concept Documents Directory

When generating questions for any subject, read the corresponding master concept document located in:
`C:\xampp\htdocs\kid\docs\MOVIES\`

### Available Subject Master Documents:
- **Playgroup English**: `C:\xampp\htdocs\kid\docs\MOVIES\ppp_eng.md`
- **Playgroup Math**: `C:\xampp\htdocs\kid\docs\MOVIES\PPP_MATH.md`
- **Playgroup CRE**: `C:\xampp\htdocs\kid\docs\MOVIES\PPP_CRE.md`
- **PP1 English**: `C:\xampp\htdocs\kid\docs\MOVIES\pp1_eng.md`
- **PP1 Math**: `C:\xampp\htdocs\kid\docs\MOVIES\pp1_math.md`
- **PP1 CRE**: `C:\xampp\htdocs\kid\docs\MOVIES\pp1_cre.md`
- **PP2 English**: `C:\xampp\htdocs\kid\docs\MOVIES\pp2_eng.md`
- **PP2 Math**: `C:\xampp\htdocs\kid\docs\MOVIES\pp2_math.md`
- **PP2 CRE**: `C:\xampp\htdocs\kid\docs\MOVIES\pp2_cre.md`

---

## 🎯 Question Structure & Focus Rules (MAX 2 TYPES PER MISSION)

> [!IMPORTANT]
> **LESSON COHESION RULE**: Do NOT randomly mix all question types in a single mission.
> - Select **MAX 2 Question Types** per mission that naturally fit the lesson topic.
> - Generate **2 to 4 questions per type** (total 4–6 for Playgroup, 6–8 for PP1/PP2) to create focused learning rhythm and mastery.
> - **DO NOT add `count_and_tap`** to English or CRE missions unless counting is explicitly part of the lesson!

### Recommended Question Type Pairings by Subject:
- **English Phonics & Literacy**: 3x `multiple_choice` + 3x `fill_in_blank` (or `matching` / `drag_sequence`).
- **Mathematics & Logic**: 3x `count_and_tap` + 3x `pattern_completion` (or `sorting` / `drag_sequence`).
- **CRE & Moral Values**: 3x `multiple_choice` + 3x `matching` (or `sorting`).

---

## 🎯 Question Quantity Rules Per Mission

| Grade Level | Target Age Group | Min Questions per Mission | Max Questions per Mission | Max Question Types |
| :--- | :---: | :---: | :---: | :---: |
| **Playgroup** | Ages 3–4 | **4 Questions** | **6 Questions** | **Max 2 Types** (2–3 qns per type) |
| **PP1** | Ages 4–5 | **6 Questions** | **8 Questions** | **Max 2 Types** (3–4 qns per type) |
| **PP2** | Ages 5–6 | **6 Questions** | **8 Questions** | **Max 2 Types** (3–4 qns per type) |
-----------------
---

## 🚫 FORBIDDEN QUESTION TYPES (DO NOT USE)

- ❌ `speak_repeat` (Voice recording questions are omitted)
- ❌ `tracing` (Screen tracing questions are omitted)
- ❌ `count_and_tap` in English or CRE missions (unless counting is part of lesson theme).

---

## ✅ ALLOWED QUESTION TYPES (7 STANDARDIZED TYPES)

### 👶 Playgroup, PP1 & PP2 Supported Types:
1. `multiple_choice`: The child taps 1 correct answer out of up to 4 visual/text options.
2. `matching`: The child matches up to 3 pairs (`pair_1_left` to `pair_1_right`, `pair_2_left` to `pair_2_right`, `pair_3_left` to `pair_3_right`).
3. `count_and_tap`: (Math only) The child counts items on screen (`count_emoji_or_image`, `target_count`, `target_word`) and selects the target count.
4. `pattern_completion`: The child completes a sequence/pattern (e.g. `🔴 🔵 🔴 🔵 [?]`) by choosing the missing item from options 1-4.
5. `sorting`: Drag-and-drop categorization where items (`pair_X_left`) are sorted into target buckets/categories (`pair_X_right`).

### 🧒👦 PP1 & PP2 Advanced Types:
6. `drag_sequence`: The child drags and arranges items into the correct order/sequence (e.g., ordering numbers `1`, `2`, `3`, `4` or story steps).
7. `fill_in_blank`: The child fills in a missing letter or number in a word/sequence (e.g., `C _ T` -> option `A`).

---

## 📊 19-Column CSV Schema Specification

Every generated CSV file MUST start with this EXACT header row (no spaces around commas):

```csv
question_type,lesson_title,prompt,prompt_image,prompt_audio,correct_answer,option_1,option_2,option_3,option_4,count_emoji_or_image,target_count,target_word,pair_1_left,pair_1_right,pair_2_left,pair_2_right,pair_3_left,pair_3_right
```

---

## 🤖 Copy-Paste System Prompt for External AI Models

Copy and paste the prompt below into ChatGPT, Claude, Gemini, or DeepSeek along with the mission concept doc text:

```text
You are an expert Early Childhood Development (ECD) Curriculum Author for KiddoQuest.

Your task is to create a valid CSV file of interactive questions for Mission [MISSION_NUMBER] based on the concept document in C:\xampp\htdocs\kid\docs\MOVIES\[SUBJECT_FILE].md.

STRICT FOCUS & COHESION RULES:
1. Output ONLY raw CSV text. No explanations, no markdown formatting blocks.
2. The CSV header MUST be:
question_type,lesson_title,prompt,prompt_image,prompt_audio,correct_answer,option_1,option_2,option_3,option_4,count_emoji_or_image,target_count,target_word,pair_1_left,pair_1_right,pair_2_left,pair_2_right,pair_3_left,pair_3_right

3. MAX 2 QUESTION TYPES PER MISSION:
- Pick ONLY 1 or 2 question types that best fit this specific lesson.
- DO NOT mix 5 or 6 different question types in one mission!
- Provide 3 to 4 questions PER chosen question type (total 6 to 8 questions per mission).
- DO NOT use count_and_tap in English or CRE unless the lesson specifically teaches counting!

4. ALLOWED QUESTION TYPES ONLY (7 TYPES):
- multiple_choice
- matching
- count_and_tap (Math only)
- pattern_completion
- sorting
- drag_sequence (PP1 & PP2 only)
- fill_in_blank (PP1 & PP2 only)

5. FORBIDDEN QUESTION TYPES (DO NOT GENERATE):
- DO NOT generate speak_repeat
- DO NOT generate tracing

6. All image references must end in .webp (e.g. q1.webp). All audio references must end in .mp3 (e.g. q1.mp3).
```
