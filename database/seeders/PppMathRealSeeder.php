<?php

namespace Database\Seeders;

use App\Models\AdventureWorld;
use App\Models\Lesson;
use App\Models\Mission;
use App\Models\QuestionBank;
use App\Models\Subject;
use App\Models\Topic;
use App\Services\QuestionBankCsvImporter;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PppMathRealSeeder extends Seeder
{
    /**
     * Seeds the real, movie-aligned Play Group Mathematics missions.
     * Only missions 1-5 are live for now — extend $missions as more
     * movies + question images finish (source: movie docs plus csvs/ppp math csv questions v2.csv).
     *
     * Idempotent: re-running clears each mission's own old question bank before re-importing
     * (no accumulating duplicates), and sweeps the retired dummy "Counter" content on first run.
     */
    public function run(): void
    {
        $this->sweepDummyContent();

        $subject = Subject::where('slug', Str::slug('Mathematics Activities') . '-pg')->first();
        if (!$subject) {
            $this->command->warn('Play Group Mathematics subject not found — run CBCMasterSeeder first.');
            return;
        }

        $topicName = 'Same, Different, Sizes & Sorting (Missions 1 to 5)';
        $topic = Topic::firstOrCreate(
            ['slug' => Str::slug($topicName)],
            [
                'subject_id' => $subject->id,
                'name' => $topicName,
                'description' => "Strand: {$topicName}",
                'sort_order' => 1,
                'status' => 'published',
            ]
        );

        // Counting content was deliberately absent until now — missions 1-5 only
        // covered sorting/classification, no numbers at all. This is a distinct
        // topic/slug from the old swept dummy counting content above so it can
        // never collide with sweepDummyContent()'s deletion list.
        $countingTopicName = 'Counting & Numbers 1 to 5 (Missions 6 to 10)';
        $countingTopic = Topic::firstOrCreate(
            ['slug' => Str::slug($countingTopicName)],
            [
                'subject_id' => $subject->id,
                'name' => $countingTopicName,
                'description' => "Strand: {$countingTopicName}",
                'sort_order' => 2,
                'status' => 'published',
            ]
        );

        // The kid-facing map only shows missions that belong to an AdventureWorld —
        // a mission with no world is invisible in the UI, so every mission needs one.
        $world = AdventureWorld::firstOrCreate(
            ['slug' => 'leos-math-adventure'],
            [
                'name' => "Leo's Math Adventure",
                'description' => 'Learn numbers, shapes, sizes, and sorting with Leo the Lion cub!',
                'icon' => '🦁',
                'theme_color' => '#F59E0B',
                'subject_id' => $subject->id,
                'sort_order' => 1,
                'is_locked' => false,
            ]
        );

        $missions = [
            1 => ['title' => 'Match the Same', 'csv' => 'PG-MATH-M01_Match_the_Same.csv'],
            2 => ['title' => 'Find the Different One', 'csv' => 'PG-MATH-M02_Find_the_Different_One.csv'],
            3 => ['title' => 'Big and Small', 'csv' => 'PG-MATH-M03_Big_and_Small.csv'],
            4 => ['title' => 'Sort by Color', 'csv' => 'PG-MATH-M04_Sort_by_Color.csv'],
            5 => ['title' => 'Sort by Size', 'csv' => 'PG-MATH-M05_Sort_by_Size.csv'],
            // Counting content — no Capcut movie exists for these yet, so they
            // reuse Mission 1's movie as a placeholder intro until real ones
            // are filmed. Flagged clearly, not meant to look finished.
            6 => ['title' => 'Counting 1 to 3', 'csv' => 'PG-MATH-M06_Counting_1_to_3.csv', 'no_movie' => true],
            7 => ['title' => 'Counting 4 and 5', 'csv' => 'PG-MATH-M07_Counting_4_and_5.csv', 'no_movie' => true],
            8 => ['title' => 'Which Number Is This', 'csv' => 'PG-MATH-M08_Which_Number_Is_This.csv', 'no_movie' => true],
            9 => ['title' => 'More or Less', 'csv' => 'PG-MATH-M09_More_or_Less.csv', 'no_movie' => true],
            10 => ['title' => 'Count and Match', 'csv' => 'PG-MATH-M10_Count_and_Match.csv', 'no_movie' => true],
        ];

        $importer = new QuestionBankCsvImporter();

        foreach ($missions as $num => $data) {
            $slug = Str::slug($data['title']);
            $missionTopic = $num <= 5 ? $topic : $countingTopic;

            $lesson = Lesson::firstOrCreate(
                ['slug' => $slug],
                ['topic_id' => $missionTopic->id, 'title' => $data['title'], 'sort_order' => $num]
            );

            // Clear this mission's OWN previous question bank before re-importing, so re-running
            // this seeder never piles up duplicate questions.
            $existingMission = Mission::withTrashed()->where('slug', $slug)->first();
            if ($existingMission && $existingMission->question_bank_id) {
                $this->deleteQuestionBank($existingMission->question_bank_id);
            }

            $csvPath = database_path('csv_imports/play_group_math/' . $data['csv']);
            $result = $importer->import($csvPath, [
                'name' => "Question Bank — {$data['title']}",
                'subject_id' => $subject->id,
                'description' => "Questions for {$data['title']}",
            ]);

            if (!$result['success']) {
                $this->command->warn("Mission {$num} ({$data['title']}) CSV import failed: " . ($result['message'] ?? 'unknown error'));
                continue;
            }

            $movieNum = str_pad((string) $num, 2, '0', STR_PAD_LEFT);
            $videoUrl = !empty($data['no_movie'])
                ? '/videos/ppp_math/movie_01.mp4' // placeholder — no real movie filmed for this one yet
                : '/videos/ppp_math/movie_' . $movieNum . '.mp4';

            $mission = Mission::withTrashed()->updateOrCreate(
                ['slug' => $slug],
                [
                    'lesson_id' => $lesson->id,
                    'adventure_world_id' => $world->id,
                    'question_bank_id' => $result['bank']->id,
                    'title' => $data['title'],
                    'display_title' => $data['title'],
                    'description' => "Learn {$data['title']} with Leo the Lion!",
                    'video_url' => $videoUrl,
                    'status' => 'published',
                    'sort_order' => $num,
                    'pass_threshold_percent' => 60,
                    'stars_reward' => 3,
                ]
            );
            if ($mission->trashed()) {
                $mission->restore();
            }

            $this->command->line("  ↳ Mission {$num}: {$data['title']} ({$result['imported_count']} questions)");
        }
    }

    private function deleteQuestionBank(int $bankId): void
    {
        $questionIds = DB::table('quiz_questions')->where('question_bank_id', $bankId)->pluck('id');
        DB::table('question_options')->whereIn('question_id', $questionIds)->delete();
        DB::table('question_bank_questions')->where('question_bank_id', $bankId)->delete();
        DB::table('quiz_questions')->whereIn('id', $questionIds)->delete();
        DB::table('question_banks')->where('id', $bankId)->delete();
    }

    /**
     * One-time sweep of the retired dummy "Safari Apple Counter" etc. content
     * (old PlaygroupMathSeeder output) — safe to run repeatedly, no-op once clean.
     */
    private function sweepDummyContent(): void
    {
        $dummyWorldSlugs = ['whispering-forest', 'sunny-meadow', 'cookie-trail'];
        $worldIds = AdventureWorld::whereIn('slug', $dummyWorldSlugs)->pluck('id');
        if ($worldIds->isNotEmpty()) {
            $missionIds = DB::table('missions')->whereIn('adventure_world_id', $worldIds)->pluck('id');
            $bankIds = DB::table('missions')->whereIn('id', $missionIds)->pluck('question_bank_id')->filter();
            foreach ($bankIds as $bankId) {
                $this->deleteQuestionBank($bankId);
            }
            DB::table('missions')->whereIn('id', $missionIds)->delete();
            AdventureWorld::whereIn('id', $worldIds)->delete();
        }

        $dummyTopicNames = [
            'Counting Numbers 1 to 3 (Missions 1 to 10)',
            'Counting Numbers 1 to 4 (Missions 11 to 15)',
            'Counting Numbers 1 to 5 (Missions 16 to 20)',
        ];
        $dummyTopicSlugs = array_map(fn ($n) => Str::slug($n), $dummyTopicNames);
        $dummyTopics = Topic::whereIn('slug', $dummyTopicSlugs)->get();
        foreach ($dummyTopics as $topic) {
            Lesson::where('topic_id', $topic->id)->delete();
            $topic->delete();
        }
    }
}
