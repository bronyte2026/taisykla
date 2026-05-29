<?php

header(
    'Content-Type: application/json; charset=utf-8'
);

/* =========================================
   CONFIG
========================================= */

$worksDir =
    __DIR__ . '/images/works';

/* =========================================
   INPUTS
========================================= */

$category =
    trim(
        $_POST['category'] ?? ''
    );

$folder =
    trim(
        $_POST['folder'] ?? ''
    );

/* =========================================
   VALIDATION
========================================= */

if (
    empty($category) ||
    empty($folder)
) {

    echo json_encode([

        'success' => false,

        'message' =>
            'Trūksta projekto duomenų.'

    ]);

    exit;
}

/* =========================================
   PATH
========================================= */

$projectPath =
    $worksDir .
    '/' .
    $category .
    '/' .
    $folder;

if (!is_dir($projectPath)) {

    echo json_encode([

        'success' => false,

        'message' =>
            'Projektas nerastas.'

    ]);

    exit;
}

/* =========================================
   DELETE RECURSIVE
========================================= */

function deleteDirectory($dir)
{
    if (!is_dir($dir)) {
        return;
    }

    $files =
        array_diff(
            scandir($dir),
            ['.', '..']
        );

    foreach ($files as $file) {

        $path =
            $dir .
            '/' .
            $file;

        if (is_dir($path)) {

            deleteDirectory($path);

        } else {

            unlink($path);

        }

    }

    rmdir($dir);
}

/* =========================================
   DELETE
========================================= */

deleteDirectory(
    $projectPath
);

/* =========================================
   RESPONSE
========================================= */

echo json_encode([

    'success' => true,

    'message' =>
        'Projektas ištrintas.'

]);