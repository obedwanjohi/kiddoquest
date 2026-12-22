<?php
$dirs = array_slice($argv, 1);
$header = ['question_type','lesson_title','prompt','prompt_image','prompt_audio','correct_answer',
    'option_1','option_2','option_3','option_4','count_emoji_or_image','target_count','target_word',
    'pair_1_left','pair_1_right','pair_2_left','pair_2_right','pair_3_left','pair_3_right'];
$found = 0;
foreach ($dirs as $base) {
    $files = [];
    if (is_dir($base)) {
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base));
        foreach ($it as $f) {
            $p = $f->getPathname();
            if (strtolower($f->getExtension()) !== 'csv') continue;
            if (stripos($p, '_archive_legacy_dummy') !== false) continue;
            if (stripos($p, '.kilo') !== false) continue;
            if (stripos($p, '_build') !== false) continue;
            if (stripos($p, '_csv_backup') !== false) continue;
            $files[] = $p;
        }
    }
    sort($files);
    foreach ($files as $path) {
        $fh = fopen($path, 'r');
        fgetcsv($fh);
        $line = 1;
        while (($row = fgetcsv($fh)) !== false) {
            $line++;
            if (count($row) < 1 || $row[0] === null) continue;
            if (count($row) < 19) $row = array_pad($row, 19, '');
            $assoc = array_combine($header, array_slice($row, 0, 19));
            if ($assoc['question_type'] === 'matching'
                && trim($assoc['pair_3_left']) === ''
                && trim($assoc['pair_1_left']) !== ''
                && (trim($assoc['target_count']) !== '' || trim($assoc['target_word']) !== '')
            ) {
                echo "$path line $line\n";
                $found++;
            }
        }
        fclose($fh);
    }
}
echo "\nTotal shift-signature rows found: $found\n";
