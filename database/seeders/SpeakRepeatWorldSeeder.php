<?php

namespace Database\Seeders;

use App\Models\AdventureWorld;
use App\Models\Lesson;
use App\Models\Mission;
use App\Models\QuestionBank;
use App\Models\QuestionOption;
use App\Models\QuizQuestion;
use App\Models\QuizType;
use App\Models\Subject;
use App\Models\Topic;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SpeakRepeatWorldSeeder extends Seeder
{
    /**
     * Difficulty tiers, not grade levels — same cross-level world for every child.
     * Each word uses a real, already-existing image (no new assets generated here).
     */
    protected array $tiers = [
        'easy' => [
            'title' => '🟢 Easy — Animals & Objects 🎙️',
            'display_title' => "Say 'Cat', 'Cow', 'Pig' & 'Sun'",
            'words' => [
                ['word' => 'Cat', 'image' => '/images/speak/cat.jpg'],
                ['word' => 'Cow', 'image' => '/images/speak/cow.jpg'],
                ['word' => 'Pig', 'image' => '/images/test_assets/pig.png'],
                ['word' => 'Sun', 'image' => '/images/test_assets/sun.png'],
            ],
        ],
        'medium' => [
            'title' => '🟡 Medium — Fruits & Animals 🎙️',
            'display_title' => "Say 'Apple', 'Banana', 'Grape' & 'Lion'",
            'words' => [
                ['word' => 'Apple', 'image' => '/images/test_assets/apple.png'],
                ['word' => 'Banana', 'image' => '/images/test_assets/banana.png'],
                ['word' => 'Grape', 'image' => '/images/test_assets/grape.png'],
                ['word' => 'Lion', 'image' => '/images/test_assets/lion.png'],
            ],
        ],
        'hard' => [
            'title' => '🔴 Hard — Big Animals 🎙️',
            'display_title' => "Say 'Elephant', 'Monkey' & 'Tiger'",
            'words' => [
                ['word' => 'Elephant', 'image' => '/images/test_assets/elephant.png'],
                ['word' => 'Monkey', 'image' => '/images/test_assets/monkey.png'],
                ['word' => 'Tiger', 'image' => '/images/test_assets/tiger.png'],
            ],
        ],
    ];

    public function run(?string $tier = null): void
    {
        $pgLevel = \App\Models\Level::where('code', 'PG')->first()
            ?? \App\Models\Level::where('slug', 'like', '%play%')->first();

        $vocabSubject = Subject::where('slug', 'like', '%english%')
            ->orWhere('slug', 'like', '%language%')
            ->orWhere('slug', 'like', '%vocabulary%')
            ->first() ?? Subject::create([
                'name' => 'English & Vocabulary',
                'slug' => 'english-vocabulary-pg',
                'code' => 'ENG-VOCAB',
                'level_id' => $pgLevel?->id,
            ]);

        $topic = Topic::firstOrCreate(
            ['slug' => 'speak-repeat-vocabulary-mastery'],
            [
                'name' => 'Speak & Repeat Vocabulary Mastery',
                'subject_id' => $vocabSubject->id,
                'sort_order' => 1,
            ]
        );

        $speakWorld = AdventureWorld::updateOrCreate(
            ['slug' => 'speak-repeat-safari'],
            [
                'name' => 'Speak & Repeat Safari 🎙️',
                'description' => 'Listen carefully, tap the microphone, and repeat words aloud across Easy, Medium, and Hard difficulty levels!',
                'icon' => '🎙️',
                'theme_color' => '#3B82F6',
                'subject_id' => $vocabSubject->id,
                'sort_order' => 5,
                'is_locked' => false,
            ]
        );

        $speakType = QuizType::where('slug', 'speak-repeat')->orWhere('slug', 'speak_repeat')->orWhere('code', 'QT-07')->first()
            ?? QuizType::firstOrCreate(
                ['slug' => 'speak-repeat'],
                ['code' => 'QT-07', 'name' => 'Speak & Repeat', 'interaction_mode' => 'voice', 'has_options' => true, 'is_scoring_type' => true]
            );

        $speakTypeId = $speakType->id;

        $tierOrder = ['easy' => 1, 'medium' => 2, 'hard' => 3];
        $tiersToSeed = $tier ? [$tier => $this->tiers[$tier] ?? null] : $this->tiers;

        foreach ($tiersToSeed as $tierKey => $tierData) {
            if (!$tierData) {
                $this->command?->warn("Unknown Speak & Repeat tier: {$tierKey}");
                continue;
            }

            $title = $tierData['title'];
            $slug = Str::slug($title);

            $qBank = QuestionBank::firstOrCreate(
                ['name' => "Speak & Repeat Bank — {$tierKey}"],
                [
                    'subject_id' => $vocabSubject->id,
                    'description' => "Speak & Repeat practice — {$tierKey} tier",
                ]
            );

            // Wipe old questions and pivot records before seeding fresh
            DB::table('question_bank_questions')->where('question_bank_id', $qBank->id)->delete();
            QuizQuestion::where('question_bank_id', $qBank->id)->forceDelete();

            $lesson = Lesson::firstOrCreate(
                ['slug' => $slug],
                [
                    'topic_id' => $topic->id,
                    'title' => $title,
                    'sort_order' => $tierOrder[$tierKey],
                ]
            );

            $mission = Mission::withTrashed()->updateOrCreate(
                ['slug' => $slug],
                [
                    'adventure_world_id' => $speakWorld->id,
                    'lesson_id' => $lesson->id,
                    'question_bank_id' => $qBank->id,
                    'title' => $title,
                    'display_title' => $tierData['display_title'],
                    'description' => "Practice saying each word out loud! ({$tierKey} tier)",
                    'video_url' => '/videos/ppp_math/movie_01.mp4',
                    'status' => 'published',
                    'sort_order' => $tierOrder[$tierKey],
                    'pass_threshold_percent' => 60,
                    'stars_reward' => 3,
                    'deleted_at' => null,
                ]
            );
            if ($mission->trashed()) {
                $mission->restore();
            }

            foreach ($tierData['words'] as $i => $wordData) {
                $word = $wordData['word'];

                $q = QuizQuestion::create([
                    'question_bank_id' => $qBank->id,
                    'quiz_type_id' => $speakTypeId,
                    'prompt' => "Listen carefully and say out loud: {$word}!",
                    'prompt_image_url' => $wordData['image'],
                    'points' => 10,
                    'sort_order' => $i + 1,
                    'scoring_config' => ['target_word' => $word],
                    'metadata' => ['tier' => $tierKey],
                ]);

                QuestionOption::create([
                    'question_id' => $q->id,
                    'text_value' => $word,
                    'image_url' => $wordData['image'],
                    'is_correct' => true,
                    'sort_order' => 1,
                ]);

                // Also attach to the pivot table like the CSV importer does.
                $qBank->assignedQuestions()->attach($q->id, ['sort_order' => $i + 1]);
            }

            $this->command?->line("  ↳ Speak & Repeat ({$tierKey}): " . count($tierData['words']) . ' words');
        }
    }
}
