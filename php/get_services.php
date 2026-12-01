<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
try {
    $rows = db()
        ->query(
            "SELECT id,title,slug,description,image_path FROM services WHERE is_published=1 ORDER BY sort_order,id",
        )
        ->fetchAll();
    json_response(["services" => $rows]);
} catch (Throwable $e) {
    error_log("get_services: " . $e->getMessage());
    json_response(["error" => "Services are temporarily unavailable."], 500);
}
