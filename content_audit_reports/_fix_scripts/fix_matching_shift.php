<?php
// Fixes the matching-question column-shift bug: for `matching` rows where the
// true pair_1 was written into target_count/target_word, shifting pair_1->pair_2
// and pair_2->pair_3 (leaving pair_3 empty). Detected by: pair_3_left === ''
// and (target_count !== '' or target_word !== '') and pair_1_left !== ''.
// Fix: shift pair_2->pair_3, pair_1->pair_2, target_count/word->pair_1, clear target_count/word.

$dirs = [
    $argv[1] ?? __DIR__,
    
];

$header = ['question_type','lesson_title','prompt','prompt_image','prompt_audio','correct_answer',
    'option_1','option_2','option_3','option_4','count_emoji_or_image','target_count','target_word',
    'pair_1_left','pair_1_right','pair_2_left','pair_2_right','pair_3_left','pair_3_right'];

$totalFilesFixed = 0;
$totalRowsFixed = 0;
$log = [];

foreach ($dirs as $dir) {
    $files = glob($dir . '/*.csv');
    sort($files);
    foreach ($files as $path) {
        $rows = [];
        $fh = fopen($path, 'r');
        $hdr = fgetcsv($fh);
        $fixedInFile = 0;
        while (($row = fgetcsv($fh)) !== false) {
            if (count($row) < 19) {
                // pad short rows
                $row = array_pad($row, 19, '');
            }
            $assoc = array_combine($header, array_slice($row, 0, 19));
            if ($assoc['question_type'] === 'matching'
                && trim($assoc['pair_3_left']) === ''
                && trim($assoc['pair_1_left']) !== ''
                && (trim($assoc['target_count']) !== '' || trim($assoc['target_word']) !== '')
            ) {
                // shift
                $assoc['pair_3_left'] = $assoc['pair_2_left'];
                $assoc['pair_3_right'] = $assoc['pair_2_right'];
                $assoc['pair_2_left'] = $assoc['pair_1_left'];
                $assoc['pair_2_right'] = $assoc['pair_1_right'];
                $assoc['pair_1_left'] = $assoc['target_count'];
                $assoc['pair_1_right'] = $assoc['target_word'];
                $assoc['target_count'] = '';
                $assoc['target_word'] = '';
                $fixedInFile++;
                $totalRowsFixed++;
            }
            $rows[] = $assoc;
        }
        fclose($fh);
        if ($fixedInFile > 0) {
            $out = fopen($path, 'w');
            fputcsv($out, $header);
            foreach ($rows as $assoc) {
                fputcsv($out, array_values($assoc));
            }
            fclose($out);
            $totalFilesFixed++;
            $log[] = basename($path) . " ($fixedInFile row" . ($fixedInFile>1?'s':'') . ")";
        }
    }
}

echo "Files fixed: $totalFilesFixed\n";
echo "Rows fixed: $totalRowsFixed\n";
echo implode("\n", $log) . "\n";
