<?php
$dirs = array_slice($argv, 1);
$bad = 0; $total = 0;
foreach ($dirs as $dir) {
    $files = glob($dir . '/*.csv');
    foreach ($files as $path) {
        $fh = fopen($path, 'r');
        $hdr = fgetcsv($fh);
        $n = count($hdr);
        $line = 1;
        while (($row = fgetcsv($fh)) !== false) {
            $line++;
            $total++;
            if (count($row) !== $n) {
                echo basename($path) . " line $line: " . count($row) . " cols (expected $n)\n";
                $bad++;
            }
        }
        fclose($fh);
    }
}
echo "Checked $total rows, $bad bad\n";
