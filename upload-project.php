<?php

header('Content-Type: application/json; charset=utf-8');

/* =====================================================
   CONFIG
===================================================== */

$worksDir = __DIR__ . '/images/works';

$response = [
    'success' => false,
    'message' => ''
];

/* =====================================================
   HELPERS
===================================================== */

function slugify($text)
{
    $text = mb_strtolower($text, 'UTF-8');

    $map = [
        'ą'=>'a','č'=>'c','ę'=>'e',
        'ė'=>'e','į'=>'i','š'=>'s',
        'ų'=>'u','ū'=>'u','ž'=>'z'
    ];

    $text = strtr($text, $map);

    $text = preg_replace('/[^a-z0-9]+/u', '-', $text);

    $text = trim($text, '-');

    return $text ?: 'project';
}

function createWebp($source, $destination, $maxWidth = 1800, $quality = 82)
{
    $info = getimagesize($source);

    if (!$info) {
        return false;
    }

    $mime = $info['mime'];

    switch ($mime) {

        case 'image/jpeg':
            $image = imagecreatefromjpeg($source);
            break;

        case 'image/png':
            $image = imagecreatefrompng($source);
            break;

        case 'image/webp':
            $image = imagecreatefromwebp($source);
            break;

        default:
            return false;
    }

    $width = imagesx($image);
    $height = imagesy($image);

    if ($width > $maxWidth) {

        $newWidth = $maxWidth;

        $newHeight =
            intval(($height / $width) * $newWidth);

        $resized =
            imagecreatetruecolor(
                $newWidth,
                $newHeight
            );

        imagealphablending($resized, true);

        imagecopyresampled(
            $resized,
            $image,
            0,
            0,
            0,
            0,
            $newWidth,
            $newHeight,
            $width,
            $height
        );

        imagedestroy($image);

        $image = $resized;
    }

    imagewebp(
        $image,
        $destination,
        $quality
    );

    imagedestroy($image);

    return true;
}

function createThumbnail($source, $destination)
{
    return createWebp(
        $source,
        $destination,
        520,
        76
    );
}

function saveUploadedImages(
    $files,
    $type,
    $projectDir
)
{
    $saved = [];

    if (!isset($files['name'])) {
        return $saved;
    }

    $count = count($files['name']);

    for ($i = 0; $i < $count; $i++) {

        if (
            empty($files['tmp_name'][$i])
        ) {
            continue;
        }

        $tmp =
            $files['tmp_name'][$i];

        $mime =
            mime_content_type($tmp);

        $allowed = [
            'image/jpeg',
            'image/png',
            'image/webp'
        ];

        if (!in_array($mime, $allowed)) {
            continue;
        }

        $index = count($saved) + 1;

        $largeName =
            $type . '-' . $index . '.webp';

        $thumbName =
            $type . '-' . $index . '-thumb.webp';

        $largePath =
            $projectDir . '/' . $largeName;

        $thumbPath =
            $projectDir . '/' . $thumbName;

        createWebp(
            $tmp,
            $largePath
        );

        createThumbnail(
            $tmp,
            $thumbPath
        );

        $saved[] = [
            'image' => $largeName,
            'thumb' => $thumbName
        ];
    }

    return $saved;
}

/* =====================================================
   INPUT
===================================================== */

$title =
    trim($_POST['title'] ?? '');

$description =
    trim($_POST['description'] ?? '');

$existingCategory =
    trim($_POST['existingCategory'] ?? '');

$newCategory =
    trim($_POST['newCategory'] ?? '');

$editSlug =
    trim($_POST['editSlug'] ?? '');

/* =====================================================
   VALIDATION
===================================================== */

if (!$title) {

    $response['message'] =
        'Neįvestas projekto pavadinimas';

    echo json_encode($response);

    exit;
}

/* =====================================================
   CATEGORY
===================================================== */

$category =
    $newCategory ?: $existingCategory;

if (!$category) {

    $response['message'] =
        'Nepasirinkta kategorija';

    echo json_encode($response);

    exit;
}

$categorySlug =
    slugify($category);

/* =====================================================
   PATHS
===================================================== */

$categoryDir =
    $worksDir . '/' . $categorySlug;

if (!is_dir($categoryDir)) {

    mkdir(
        $categoryDir,
        0777,
        true
    );
}

$projectSlug =
    $editSlug
        ? $editSlug
        : slugify($title);

$projectDir =
    $categoryDir . '/' . $projectSlug;

/* =====================================================
   CREATE DIR
===================================================== */

if (!is_dir($projectDir)) {

    mkdir(
        $projectDir,
        0777,
        true
    );
}

/* =====================================================
   SAVE IMAGES
===================================================== */

$beforeImages =
    saveUploadedImages(
        $_FILES['beforeImages'] ?? [],
        'before',
        $projectDir
    );

$afterImages =
    saveUploadedImages(
        $_FILES['afterImages'] ?? [],
        'after',
        $projectDir
    );

/* =====================================================
   EXISTING IMAGES (EDIT MODE)
===================================================== */

$existingBefore =
    json_decode(
        $_POST['existingBefore'] ?? '[]',
        true
    );

$existingAfter =
    json_decode(
        $_POST['existingAfter'] ?? '[]',
        true
    );

if (!is_array($existingBefore)) {
    $existingBefore = [];
}

if (!is_array($existingAfter)) {
    $existingAfter = [];
}

/* =====================================================
   FINAL ARRAYS
===================================================== */

$finalBefore =
    array_merge(
        $existingBefore,
        array_column(
            $beforeImages,
            'image'
        )
    );

$finalAfter =
    array_merge(
        $existingAfter,
        array_column(
            $afterImages,
            'image'
        )
    );

/* =====================================================
   CLEAN OLD FILES
===================================================== */

$existingFiles =
    scandir($projectDir);

foreach ($existingFiles as $file) {

    if (
        $file === '.' ||
        $file === '..' ||
        $file === 'info.json'
    ) {
        continue;
    }

    $keep = false;

    foreach ($finalBefore as $img) {

        if (
            str_contains($file, pathinfo($img, PATHINFO_FILENAME))
        ) {
            $keep = true;
        }
    }

    foreach ($finalAfter as $img) {

        if (
            str_contains($file, pathinfo($img, PATHINFO_FILENAME))
        ) {
            $keep = true;
        }
    }

    if (!$keep) {

        @unlink(
            $projectDir . '/' . $file
        );
    }
}

/* =====================================================
   REORDER / RENAME
===================================================== */

function reorderImages(
    $projectDir,
    $images,
    $type
)
{
    $result = [];

    $i = 1;

    foreach ($images as $image) {

        $base =
            pathinfo(
                $image,
                PATHINFO_FILENAME
            );

        $oldLarge =
            $projectDir . '/' . $image;

        $oldThumb =
            $projectDir . '/' .
            $base .
            '-thumb.webp';

        $newLargeName =
            $type . '-' . $i . '.webp';

        $newThumbName =
            $type . '-' . $i . '-thumb.webp';

        $newLarge =
            $projectDir . '/' .
            $newLargeName;

        $newThumb =
            $projectDir . '/' .
            $newThumbName;

        if (
            file_exists($oldLarge)
        ) {
            rename(
                $oldLarge,
                $newLarge
            );
        }

        if (
            file_exists($oldThumb)
        ) {
            rename(
                $oldThumb,
                $newThumb
            );
        }

        $result[] = $newLargeName;

        $i++;
    }

    return $result;
}

$finalBefore =
    reorderImages(
        $projectDir,
        $finalBefore,
        'before'
    );

$finalAfter =
    reorderImages(
        $projectDir,
        $finalAfter,
        'after'
    );

/* =====================================================
   SAVE INFO.JSON
===================================================== */

$info = [

    'title' => $title,

    'description' => $description,

    'category' => $category

];

file_put_contents(

    $projectDir . '/info.json',

    json_encode(
        $info,
        JSON_PRETTY_PRINT |
        JSON_UNESCAPED_UNICODE
    )
);

/* =====================================================
   DONE
===================================================== */

$response['success'] = true;

$response['message'] =
    'Projektas išsaugotas';

echo json_encode($response);