<?php
declare(strict_types=1);
require_once __DIR__ . "/auth.php";
require_admin();
$type = (string) ($_GET["type"] ?? "");
$tables = [
    "events" => "events",
    "services" => "services",
    "members" => "group_members",
    "music" => "music_releases",
    "videos" => "videos",
    "products" => "products",
    "bookings" => "bookings",
    "messages" => "contact_messages",
    "settings" => "site_settings",
];
if (!isset($tables[$type])) {
    json_response(["error" => "Unknown content type."], 400);
}
try {
    if ($type === "settings") {
        $rows = db()
            ->query(
                "SELECT setting_key,setting_value FROM site_settings ORDER BY setting_key",
            )
            ->fetchAll();
    } else {
        $table = $tables[$type];
        $rows = db()
            ->query("SELECT * FROM `" . $table . "` ORDER BY id DESC LIMIT 500")
            ->fetchAll();
    }
    json_response(["items" => $rows]);
} catch (Throwable $e) {
    error_log("admin_data: " . $e->getMessage());
    json_response(["error" => "Could not load admin data."], 500);
}
