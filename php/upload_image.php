<?php
declare(strict_types=1);
require_once __DIR__ . "/auth.php";
require_admin();
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json_response(["error" => "Method not allowed."], 405);
}
require_csrf();
$kind = (string) ($_POST["kind"] ?? "gallery");
$dirs = [
    "events" => "events",
    "gallery" => "gallery",
    "products" => "products",
    "music" => "music",
];
if (!isset($dirs[$kind])) {
    json_response(["error" => "Unknown upload type."], 422);
}
if (!isset($_FILES["image"]) || $_FILES["image"]["error"] !== UPLOAD_ERR_OK) {
    json_response(["error" => "Choose an image to upload."], 422);
}
$file = $_FILES["image"];
if ($file["size"] > 5 * 1024 * 1024) {
    json_response(["error" => "Maximum image size is 5 MB."], 422);
}
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file["tmp_name"]);
$allowed = [
    "image/jpeg" => "jpg",
    "image/png" => "png",
    "image/webp" => "webp",
];
if (!isset($allowed[$mime]) || !getimagesize($file["tmp_name"])) {
    json_response(
        ["error" => "Only valid JPG, PNG and WebP images are accepted."],
        422,
    );
}
$folder = $dirs[$kind];
$base = dirname(__DIR__) . "/uploads/" . $folder;
if (!is_dir($base) && !mkdir($base, 0755, true)) {
    json_response(["error" => "Upload directory is unavailable."], 500);
}
$filename = bin2hex(random_bytes(16)) . "." . $allowed[$mime];
if (!move_uploaded_file($file["tmp_name"], $base . "/" . $filename)) {
    json_response(["error" => "Image upload failed."], 500);
}
json_response(
    ["success" => true, "path" => "uploads/" . $folder . "/" . $filename],
    201,
);
