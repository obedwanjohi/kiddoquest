<?php
// Shuffles multiple_choice / fill_in_blank option order per-row (seeded differently each row)
// so the correct-answer position is no longer a fixed, predictable pattern.
// Updates correct_answer to track the moved correct option. Never touches matching rows.

$path = __DIR__ . '/../../movie docs plus csvs/grade 2 math csv questions v3.csv';
$header = ['question_type','lesson_title','prompt','prompt_image','prompt_audio','correct_answer',
    'option_1','option_2','option_3','option_4','count_emoji_or_image','target_count','target_word',
    'pair_1_left','pair_1_right','pair_2_left','pair_2_right','pair_3_left','pair_3_right'];

$fh = fopen($path, 'r');
fgetcsv($fh);
$rows = [];
$shuffled = 0;
$optionCounts = [];
while (($row = fgetcsv($fh)) !== false) {
    if (count($row) < 19) $row = array_pad($row, 19, '');
    $assoc = array_combine($header, array_slice($row, 0, 19));

    if (in_array($assoc['question_type'], ['multiple_choice', 'fill_in_blank'])) {
        $opts = [$assoc['option_1'], $assoc['option_2'], $assoc['option_3'], $assoc['option_4']];
        $nonEmpty = array_filter($opts, fn($v) => trim($v) !== '');
        $n = count($nonEmpty);
        $optionCounts[$n] = ($optionCounts[$n] ?? 0) + 1;

        $correctIdx = (int)$assoc['correct_answer'] - 1; // 0-based
        if ($correctIdx >= 0 && $correctIdx < $n && $n >= 2) {
            $correctValue = $opts[$correctIdx];
            // build permutation of the first $n slots
            $indices = range(0, $n - 1);
            shuffle($indices); // true random each call
            $newOpts = $opts; // keep trailing empties in place
            for ($i = 0; $i < $n; $i++) {
                $newOpts[$i] = $opts[$indices[$i]];
            }
            // find new position of the correct value
            $newCorrectIdx = array_search($correctValue, $newOpts, true);
            $assoc['option_1'] = $newOpts[0];
            $assoc['option_2'] = $newOpts[1] ?? '';
            $assoc['option_3'] = $newOpts[2] ?? '';
            $assoc['option_4'] = $newOpts[3] ?? '';
            $assoc['correct_answer'] = (string)($newCorrectIdx + 1);
            $shuffled++;
        }
    }
    $rows[] = $assoc;
}
fclose($fh);

$out = fopen($path, 'w');
fputcsv($out, $header);
foreach ($rows as $assoc) {
    fputcsv($out, array_values($assoc));
}
fclose($out);

echo "Shuffled $shuffled rows\n";
print_r($optionCounts);
