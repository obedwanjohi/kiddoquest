<?php
// Detects matching rows where 2+ right-side (or left-side) values are identical.
$dirs = [
    __DIR__ . '/../../database/csv_imports/pp2_math',
    __DIR__ . '/../../database/csv_imports/pp2_english',
];
$header = ['question_type','lesson_title','prompt','prompt_image','prompt_audio','correct_answer',
    'option_1','option_2','option_3','option_4','count_emoji_or_image','target_count','target_word',
    'pair_1_left','pair_1_right','pair_2_left','pair_2_right','pair_3_left','pair_3_right'];

$dupCount = 0; $totalMatching = 0; $log = [];
foreach ($dirs as $dir) {
    $files = glob($dir . '/*.csv');
    sort($files);
    foreach ($files as $path) {
        $fh = fopen($path, 'r');
        fgetcsv($fh);
        while (($row = fgetcsv($fh)) !== false) {
            if (count($row) < 19) $row = array_pad($row, 19, '');
            $assoc = array_combine($header, array_slice($row, 0, 19));
            if ($assoc['question_type'] !== 'matching') continue;
            $totalMatching++;
            $rights = array_filter([$assoc['pair_1_right'],$assoc['pair_2_right'],$assoc['pair_3_right']], fn($v)=>trim($v)!=='');
            $lefts = array_filter([$assoc['pair_1_left'],$assoc['pair_2_left'],$assoc['pair_3_left']], fn($v)=>trim($v)!=='');
            $dupRight = count($rights) !== count(array_unique($rights));
            $dupLeft = count($lefts) !== count(array_unique($lefts));
            if ($dupRight || $dupLeft) {
                $dupCount++;
                $log[] = basename($path) . " | L:[" . implode(' / ',$lefts) . "] R:[" . implode(' / ',$rights) . "]" . ($dupRight?" DUP-RIGHT":"") . ($dupLeft?" DUP-LEFT":"");
            }
        }
        fclose($fh);
    }
}
echo "Total matching rows: $totalMatching\n";
echo "Rows with duplicate values: $dupCount\n\n";
echo implode("\n", $log) . "\n";
