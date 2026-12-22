<?php
$dir = __DIR__ . '/../../movie docs plus csvs';
$files = glob($dir . '/grade * csv questions v3.csv');
sort($files);
foreach ($files as $path) {
    if (stripos($path, 'math') !== false && stripos(basename($path), 'grade 2 math') !== false) continue; // already fixed
    $fh = fopen($path, 'r');
    fgetcsv($fh);
    $counts = [];
    while (($row = fgetcsv($fh)) !== false) {
        if (in_array($row[0], ['multiple_choice', 'fill_in_blank'])) {
            $counts[$row[5]] = ($counts[$row[5]] ?? 0) + 1;
        }
    }
    fclose($fh);
    $total = array_sum($counts);
    $max = max($counts);
    $pct = round(100 * $max / $total);
    echo basename($path) . ": " . json_encode($counts) . " (most-common position = {$pct}% of rows)\n";
}
