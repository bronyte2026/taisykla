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
   HELPERS
========================================= */

function slugify($text)
{
    $text =
        strtolower($text);

    $text =
        preg_replace(
            '/[^a-z0-9]+/u',
            '-',
            $text
        );

    return trim($text, '-');
}

function ensureDir($path)
{
    if (!is_dir($path)) {

        mkdir(
            $path,
            0777,
            true
        );

    }
}

function saveImages(
    $files,
    $targetDir,
    $prefix
)
{
    if (
        empty($files['name'][0])
    ) {
        return;
    }

    $allowed =
        ['jpg','jpeg','png','webp'];

    $existing =
        glob(
            $targetDir .
            '/' .
            $prefix .
            '-*.*'
        );

    $index =
        count($existing) + 1;

    foreach (
        $files['name']
        as $key => $name
    ) {

        if (
            empty($name)
        ) {
            continue;
        }

        $tmp =
            $files['tmp_name'][$key];

        $ext =
            strtolower(
                pathinfo(
                    $name,
                    PATHINFO_EXTENSION
                )
            );

        if (
            !in_array(
                $ext,
                $allowed
            )
        ) {
            continue;
        }

        $newName =
            $prefix .
            '-' .
            $index .
            '.' .
            $ext;

        move_uploaded_file(
            $tmp,
            $targetDir .
            '/' .
            $newName
        );

        $index++;
    }
}

/* =========================================
   INPUTS
========================================= */

$title =
    trim(
        $_POST['title'] ?? ''
    );

$description =
    trim(
        $_POST['description'] ?? ''
    );

$folder =
    trim(
        $_POST['folder'] ?? ''
    );

$oldCategory =
    trim(
        $_POST['oldCategory'] ?? ''
    );

$selectedCategory =
    trim(
        $_POST['category'] ?? ''
    );

$newCategory =
    trim(
        $_POST['newCategory'] ?? ''
    );

/* =========================================
   VALIDATION
========================================= */

if (
    empty($folder) ||
    empty($oldCategory)
) {

    echo json_encode([
        'success' => false,
        'message' =>
            'Neteisingi projekto duomenys.'
    ]);

    exit;
}

/* =========================================
   CATEGORY
========================================= */

if (!empty($newCategory)) {

    $newCategorySlug =
        slugify($newCategory);

} else {

    $newCategorySlug =
        slugify($selectedCategory);

}

if (
    empty($newCategorySlug)
) {

    echo json_encode([
        'success' => false,
        'message' =>
            'Pasirinkite kategoriją.'
    ]);

    exit;
}

/* =========================================
   PATHS
========================================= */

$oldPath =
    $worksDir .
    '/' .
    $oldCategory .
    '/' .
    $folder;

$newCategoryPath =
    $worksDir .
    '/' .
    $newCategorySlug;

$newPath =
    $newCategoryPath .
    '/' .
    $folder;

if (!is_dir($oldPath)) {

    echo json_encode([
        'success' => false,
        'message' =>
            'Projektas nerastas.'
    ]);

    exit;
}

/* =========================================
   MOVE CATEGORY IF CHANGED
========================================= */

if (
    $oldCategory !==
    $newCategorySlug
) {

    ensureDir(
        $newCategoryPath
    );

    rename(
        $oldPath,
        $newPath
    );

} else {

    $newPath =
        $oldPath;

}

/* =========================================
   UPDATE INFO.JSON
========================================= */

$info = [

    'title' =>
        $title,

    'description' =>
        $description

];

file_put_contents(

    $newPath .
    '/info.json',

    json_encode(
        $info,
        JSON_PRETTY_PRINT |
        JSON_UNESCAPED_UNICODE
    )

);

/* =========================================
   ADD BEFORE IMAGES
========================================= */

if (
    isset($_FILES['before'])
) {

    saveImages(
        $_FILES['before'],
        $newPath,
        'before'
    );

}

/* =========================================
   ADD AFTER IMAGES
========================================= */

if (
    isset($_FILES['after'])
) {

    saveImages(
        $_FILES['after'],
        $newPath,
        'after'
    );

}

/* =========================================
   RESPONSE
========================================= */

echo json_encode([

    'success' => true,

    'message' =>
        'Projektas atnaujintas.'

]);