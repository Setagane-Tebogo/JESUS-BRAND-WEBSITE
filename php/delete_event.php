<?php
declare(strict_types=1);
require_once __DIR__ . "/auth.php";
require_admin();
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json_response(["error" => "Method not allowed."], 405);
}
require_csrf();
$d = json_decode((string) file_get_contents("php://input"), true) ?? $_POST;
$id = filter_var($d["id"] ?? null, FILTER_VALIDATE_INT);
if (!$id) {
    json_response(["error" => "Valid event ID is required."], 422);
}
try {
    $q = db()->prepare("DELETE FROM events WHERE id=?");
    $q->execute([$id]);
    if (!$q->rowCount()) {
        json_response(["error" => "Event not found."], 404);
    }
    json_response(["success" => true]);
} catch (Throwable $e) {
    error_log("delete_event: " . $e->getMessage());
    json_response(["error" => "Event could not be deleted."], 500);
}
