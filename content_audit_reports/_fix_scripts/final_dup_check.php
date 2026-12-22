<?php
$dirs = array_slice($argv, 1);
$header = ['question_type','lesson_title','prompt','prompt_image','prompt_audio','correct_answer',
    'option_1','option_2','option_3','option_4','count_emoji_or_image','target_count','target_word',
    'pair_1_left','pair_1_right','pair_2_left','pair_2_right','pair_3_left','pair_3_right'];
$total = 0; $dup = 0;
foreach ($dirs as $base) {
    $files = [];
    if (is_dir($base)) {
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base));
        foreach ($it as $f) { if (strtolower($f->getExtension()) === 'csv') $files[] = $f->getPathname(); }
    }
    sort($files);
    foreach ($files as $path) {
        $fh = fopen($path, 'r');
        fgetcsv($fh);
        while (($row = fgetcsv($fh)) !== false) {
            if (count($row) < 1 || $row[0] === null) continue;
            if (count($row) < 19) $row = array_pad($row, 19, '');
            $assoc = array_combine($header, array_slice($row, 0, 19));
            if ($assoc['question_type'] !== 'matching') continue;
            $total++;
            $rights = array_filter([$assoc['pair_1_right'],$assoc['pair_2_right'],$assoc['pair_3_right']], fn($v)=>trim($v)!=='');
            $lefts = array_filter([$assoc['pair_1_left'],$assoc['pair_2_left'],$assoc['pair_3_left']], fn($v)=>trim($v)!=='');
            $dupRight = count($rights) >= 2 && count($rights) !== count(array_unique($rights));
            $dupLeft = count($lefts) >= 2 && count($lefts) !== count(array_unique($lefts));
            if ($dupRight || $dupLeft) {
                $dup++;
                echo basename($path) . " | L:[" . implode(' / ',$lefts) . "] R:[" . implode(' / ',$rights) . "]" . ($dupRight?" DUP-RIGHT":"") . ($dupLeft?" DUP-LEFT":"") . "\n";
            }
        }
        fclose($fh);
    }
}
echo "\nTotal matching/sorting rows: $total, with duplicates: $dup\n";
