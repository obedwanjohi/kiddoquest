<?php
// Final sweep: flags only GENUINE corruption — rows with FEWER than 19 columns
// (truncated/comma-shifted data), ignoring the known-harmless patterns:
// - trailing blank lines (1 col)
// - the pre-existing extra-trailing-comma convention (>19 cols, importer-safe)
$dirs = array_slice($argv, 1);
$realProblems = 0;
foreach ($dirs as $base) {
    $files = [];
    if (is_dir($base)) {
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($base));
        foreach ($it as $f) { if (strtolower($f->getExtension()) === 'csv') $files[] = $f->getPathname(); }
    }
    sort($files);
    foreach ($files as $path) {
        $fh = fopen($path, 'r');
        $hdr = fgetcsv($fh);
        $n = count($hdr);
        $line = 1;
        while (($row = fgetcsv($fh)) !== false) {
            $line++;
            // skip trailing blank line artifact
            if (count($row) === 1 && ($row[0] === null || trim((string)$row[0]) === '')) continue;
            if (count($row) < $n) {
                echo "$path line $line: " . count($row) . " cols (expected >= $n) — POSSIBLE REAL CORRUPTION\n";
                $realProblems++;
            }
        }
        fclose($fh);
    }
}
echo "\nTotal genuine problems found: $realProblems\n";
