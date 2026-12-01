<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
try {
    $rows = db()
        ->query(
            "SELECT id,title,description,video_url,thumbnail_path,published_at FROM videos WHERE is_published=1 ORDER BY published_at DESC,id DESC",
        )
        ->fetchAll();
    json_response(["videos" => $rows]);
} catch (Throwable $e) {
    error_log("get_videos: " . $e->getMessage());
    json_response(["error" => "Videos are temporarily unavailable."], 500);
}
