<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
try {
    $rows = db()
        ->query(
            "SELECT id,title,image_path,alt_text,category FROM gallery_images WHERE is_published=1 ORDER BY sort_order,id DESC",
        )
        ->fetchAll();
    json_response(["images" => $rows]);
} catch (Throwable $e) {
    error_log("get_gallery: " . $e->getMessage());
    json_response(["error" => "Gallery is temporarily unavailable."], 500);
}
