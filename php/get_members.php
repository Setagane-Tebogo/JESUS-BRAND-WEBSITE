<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
try {
    $rows = db()
        ->query(
            "SELECT id,name,role,bio,image_path FROM group_members WHERE is_published=1 ORDER BY sort_order,id",
        )
        ->fetchAll();
    json_response(["members" => $rows]);
} catch (Throwable $e) {
    error_log("get_members: " . $e->getMessage());
    json_response(
        ["error" => "Group profiles are temporarily unavailable."],
        500,
    );
}
