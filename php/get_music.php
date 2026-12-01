<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
try {
    $rows = db()
        ->query(
            "SELECT id,title,release_type,description,cover_image,release_date,spotify_url,apple_music_url,youtube_url FROM music_releases WHERE is_published=1 ORDER BY release_date DESC,id DESC",
        )
        ->fetchAll();
    json_response(["releases" => $rows]);
} catch (Throwable $e) {
    error_log("get_music: " . $e->getMessage());
    json_response(["error" => "Music is temporarily unavailable."], 500);
}
