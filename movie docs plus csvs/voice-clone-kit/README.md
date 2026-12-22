# 🎙️ Voice Clone Kit — recreate our 2 KiddoQuest voices on any Fish Audio account

Do this ONCE on every new Fish Audio account, before audio generation.

## The two files in this folder

| File | Creates voice | Used for |
|---|---|---|
| `1-CLONE-PPP-VOICE.mp3` | **ppp** | Playgroup, PP1, PP2 — warm nurturing storyteller |
| `2-CLONE-GRADE-VOICE.mp3` | **grade** | Grades 1–3 — energetic clear teacher |

## Steps (per voice, ~1 minute each)

1. Log in to fish.audio on the new account
2. Go to **My Voices** → **Create Voice** (or the + / Instant Clone button)
3. Choose **Clone** (upload reference audio) — NOT "Design"
4. Upload the MP3 from this folder
5. If there is a crop/trim step, keep the first 30–45 seconds (skip long silences)
6. Listen to the preview — it should sound like Leo's narrator from our movies
7. **Name it EXACTLY** (lowercase): `ppp` or `grade` ← CRITICAL! The batch script finds voices by these exact names
8. Save

After creating **grade**: open its settings and **lower the speed slightly** (the default came out too fast last time).

## Fallback: if clone quality disappoints → Voice Design

**Voice name: `ppp`**
> A warm, nurturing female storyteller for children aged 3 to 6. Gentle and affectionate, like a loving kindergarten teacher reading a bedtime story. Soft, rounded tone with a slight sing-song lilt when praising a child, and a hushed tenderness for prayers. Unhurried pace with clear pauses, pronouncing every word simply. Kenyan English accent — natural and warm, never harsh or rushed. Sounds like she is smiling while she speaks.

**Voice name: `grade`**
> An energetic but measured young female teacher for children aged 6 to 9. Bright, confident and encouraging, like a lively classroom teacher who makes learning feel like a game. Crisp, clear articulation with lively emphasis on key words, enthusiastic but never overwhelming. Slightly slower than normal speaking pace so every instruction lands clearly. Kenyan English accent — polished and friendly.

## Preview test line (paste in the TTS studio after creating)

- ppp: `Welcome to KiddoQuest! Hello friends! Leo here! Today we learn… God made me! Great job friend! Bye-bye little learner!`
- grade: `Welcome to KiddoQuest! Outstanding work today — you're ready! Let's go crush those challenge questions!`

## After both voices exist

Tell Claude → the batch relaunches → remaining clips generate automatically.
