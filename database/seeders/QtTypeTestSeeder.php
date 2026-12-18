<?php

namespace Database\Seeders;

use App\Models\AdventureWorld;
use App\Models\Lesson;
use App\Models\Mission;
use App\Models\Subject;
use App\Models\Topic;
use App\Services\QuestionBankCsvImporter;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class QtTypeTestSeeder extends Seeder
{
    /**
     * Throwaway, disposable test missions — one per question-type that hadn't been
     * seeded+played live yet (pattern_completion, count_and_tap, fill_in_blank).
     * Real assets, real CSV rows, same seeder path real content will use. Not part
     * of the real curriculum — safe to delete once each type is confirmed working.
     */
    public function run(): void
    {
        $missions = [
            [
                'title' => 'QT Test — Pattern Completion',
                'subject_slug' => Str::slug('Mathematics Activities') . '-pg',
                'csv' => 'test_pattern_completion.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
            [
                'title' => 'QT Test — Count and Tap',
                'subject_slug' => Str::slug('Mathematics Activities') . '-pg',
                'csv' => 'test_count_and_tap.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
            [
                'title' => 'QT Test — Fill in the Blank',
                'subject_slug' => Str::slug('Language & Phonics Activities') . '-pp2',
                'csv' => 'test_fill_in_blank.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
            [
                'title' => 'Math Variety Demo (Grade 1-3 content)',
                'subject_slug' => Str::slug('Mathematics Activities') . '-pg',
                'csv' => 'test_math_variety_demo.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
            [
                'title' => 'QT Test — Spelling',
                'subject_slug' => Str::slug('Language & Phonics Activities') . '-pp2',
                'csv' => 'test_spelling.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
            [
                'title' => 'QT Test — Memory Match',
                'subject_slug' => Str::slug('Language & Phonics Activities') . '-pp2',
                'csv' => 'test_memory_match.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
            [
                'title' => 'QT Test — Spot & Find',
                'subject_slug' => Str::slug('Language & Phonics Activities') . '-pp2',
                'csv' => 'test_spot_find.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
            [
                'title' => 'QT Test — Math Entry',
                'subject_slug' => Str::slug('Mathematics Activities') . '-pg',
                'csv' => 'test_math_entry.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
            [
                'title' => 'QT Test — ALL TYPES (one of every question type)',
                'subject_slug' => Str::slug('Mathematics Activities') . '-pg',
                'csv' => 'test_all_types.csv',
                'video' => '/videos/ppp_math/movie_01.mp4',
            ],
        ];

        $importer = new QuestionBankCsvImporter();

        foreach ($missions as $num => $data) {
            $subject = Subject::where('slug', $data['subject_slug'])->first();
            if (!$subject) {
                $this->command->warn("Subject not found for slug {$data['subject_slug']} — skipping {$data['title']}");
                continue;
            }

            $world = AdventureWorld::firstOrCreate(
                ['slug' => 'qt-type-tests'],
                [
                    'name' => '🧪 QT Type Tests',
                    'description' => 'Disposable test missions for verifying each question type renders correctly.',
                    'icon' => '🧪',
                    'theme_color' => '#8B5CF6',
                    'subject_id' => $subject->id,
                    'sort_order' => 999,
                    'is_locked' => false,
                ]
            );

            $slug = Str::slug($data['title']);

            $lesson = Lesson::firstOrCreate(
                ['slug' => $slug],
                ['topic_id' => $this->testTopic($subject)->id, 'title' => $data['title'], 'sort_order' => $num + 1]
            );

            $existingMission = Mission::withTrashed()->where('slug', $slug)->first();
            if ($existingMission && $existingMission->question_bank_id) {
                $this->deleteQuestionBank($existingMission->question_bank_id);
            }

            $csvPath = database_path('csv_imports/_qt_tests/' . $data['csv']);
            $result = $importer->import($csvPath, [
                'name' => "Question Bank — {$data['title']}",
                'subject_id' => $subject->id,
                'description' => "Test questions for {$data['title']}",
            ]);

            if (!$result['success']) {
                $this->command->warn("{$data['title']} CSV import failed: " . ($result['message'] ?? 'unknown error'));
                continue;
            }

            $mission = Mission::withTrashed()->updateOrCreate(
                ['slug' => $slug],
                [
                    'lesson_id' => $lesson->id,
                    'adventure_world_id' => $world->id,
                    'question_bank_id' => $result['bank']->id,
                    'title' => $data['title'],
                    'display_title' => $data['title'],
                    'description' => "Testing: {$data['title']}",
                    'video_url' => $data['video'],
                    'status' => 'published',
                    'sort_order' => $num + 1,
                    'pass_threshold_percent' => 60,
                    'stars_reward' => 3,
                ]
            );
            if ($mission->trashed()) {
                $mission->restore();
            }

            $this->command->line("  ↳ {$data['title']}: {$result['imported_count']} questions");
        }
    }

    private function testTopic(Subject $subject): Topic
    {
        return Topic::firstOrCreate(
            ['slug' => 'qt-type-tests-' . $subject->id],
            [
                'subject_id' => $subject->id,
                'name' => 'QT Type Tests',
                'description' => 'Disposable test lessons for question-type verification',
                'sort_order' => 999,
                'status' => 'published',
            ]
        );
    }

    private function deleteQuestionBank(int $bankId): void
    {
        $questionIds = DB::table('quiz_questions')->where('question_bank_id', $bankId)->pluck('id');
        DB::table('question_options')->whereIn('question_id', $questionIds)->delete();
        DB::table('question_bank_questions')->where('question_bank_id', $bankId)->delete();
        DB::table('quiz_questions')->whereIn('id', $questionIds)->delete();
        DB::table('question_banks')->where('id', $bankId)->delete();
    }
}
