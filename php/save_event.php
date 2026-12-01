<?php
declare(strict_types=1);
require_once __DIR__ . "/auth.php";
require_admin();
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json_response(["error" => "Method not allowed."], 405);
}
require_csrf();
$d = json_decode((string) file_get_contents("php://input"), true) ?? $_POST;
$id = (int) ($d["id"] ?? 0);
$title = trim((string) ($d["title"] ?? ""));
$date = trim((string) ($d["event_date"] ?? ""));
$venue = trim((string) ($d["venue"] ?? ""));
$city = trim((string) ($d["city"] ?? ""));
$desc = trim((string) ($d["description"] ?? ""));
$poster = trim((string) ($d["poster"] ?? ""));
$ticket = trim((string) ($d["ticket_url"] ?? ""));
$published = !empty($d["is_published"]) ? 1 : 0;
if (
    strlen($title) < 2 ||
    strlen($title) > 180 ||
    !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) ||
    strlen($venue) < 2 ||
    strlen($venue) > 180 ||
    strlen($city) > 120 ||
    strlen($desc) > 5000 ||
    strlen($poster) > 500 ||
    strlen($ticket) > 500 ||
    ($ticket !== "" && !filter_var($ticket, FILTER_VALIDATE_URL))
) {
    json_response(["error" => "Check the event fields and try again."], 422);
}
try {
    if ($id) {
        $q = db()->prepare(
            "UPDATE events SET title=?,event_date=?,event_time=?,venue=?,city=?,description=?,poster=?,ticket_url=?,is_published=? WHERE id=?",
        );
        $q->execute([
            $title,
            $date,
            $d["event_time"] ?? null,
            $venue,
            $city ?: null,
            $desc ?: null,
            $poster ?: null,
            $ticket ?: null,
            $published,
            $id,
        ]);
    } else {
        $q = db()->prepare(
            "INSERT INTO events(title,event_date,event_time,venue,city,description,poster,ticket_url,is_published) VALUES(?,?,?,?,?,?,?,?,?)",
        );
        $q->execute([
            $title,
            $date,
            $d["event_time"] ?? null,
            $venue,
            $city ?: null,
            $desc ?: null,
            $poster ?: null,
            $ticket ?: null,
            $published,
        ]);
    }
    json_response(["success" => true, "id" => $id ?: db()->lastInsertId()]);
} catch (Throwable $e) {
    error_log("save_event: " . $e->getMessage());
    json_response(["error" => "Event could not be saved."], 500);
}
