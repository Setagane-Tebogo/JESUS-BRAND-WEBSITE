<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
header("Cache-Control: public, max-age=60");
try {
    $includePast =
        isset($_GET["include_past"]) && $_GET["include_past"] === "1";
    $sql =
        "SELECT id, title, event_date, event_time, venue, city, description, poster, ticket_url FROM events WHERE is_published = 1 " .
        ($includePast ? "" : "AND event_date >= CURDATE() ") .
        "ORDER BY event_date ASC, event_time ASC LIMIT 48";
    $stmt = db()->prepare($sql);
    $stmt->execute();
    json_response(["events" => $stmt->fetchAll()]);
} catch (Throwable $e) {
    error_log("get_events failed: " . $e->getMessage());
    json_response(["error" => "Events are temporarily unavailable."], 500);
}
