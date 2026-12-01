<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json_response(["error" => "Method not allowed."], 405);
}
if (!empty($_POST["website"])) {
    json_response(["error" => "Invalid request."], 400);
}
$name = trim((string) ($_POST["full_name"] ?? ""));
$org = trim((string) ($_POST["organisation"] ?? ""));
$email = filter_var(
    trim((string) ($_POST["email"] ?? "")),
    FILTER_VALIDATE_EMAIL,
);
$phone = trim((string) ($_POST["phone"] ?? ""));
$type = trim((string) ($_POST["event_type"] ?? ""));
$service = trim((string) ($_POST["requested_service"] ?? ""));
$date = trim((string) ($_POST["event_date"] ?? ""));
$time = trim((string) ($_POST["event_time"] ?? ""));
$venue = trim((string) ($_POST["venue"] ?? ""));
$location = trim((string) ($_POST["location"] ?? ""));
$aud = filter_var($_POST["audience_size"] ?? null, FILTER_VALIDATE_INT);
$budget = trim((string) ($_POST["budget"] ?? ""));
$details = trim((string) ($_POST["details"] ?? ""));
if (
    strlen($name) < 2 ||
    strlen($name) > 160 ||
    strlen($org) < 2 ||
    strlen($org) > 180 ||
    !$email ||
    strlen($phone) < 5 ||
    strlen($phone) > 40 ||
    strlen($type) > 120 ||
    $type === "" ||
    strlen($service) > 160 ||
    $service === "" ||
    !preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) ||
    $date < date("Y-m-d") ||
    strlen($venue) < 2 ||
    strlen($venue) > 180 ||
    strlen($location) < 2 ||
    strlen($location) > 180 ||
    ($aud !== false && $aud !== null && $aud < 1) ||
    ($budget !== "" && (!is_numeric($budget) || $budget < 0)) ||
    strlen($details) > 5000
) {
    json_response(
        ["error" => "Please check the required fields and try again."],
        422,
    );
}
try {
    $ref = "JBR-" . strtoupper(bin2hex(random_bytes(4)));
    $q = db()->prepare(
        "INSERT INTO bookings(reference,full_name,organisation,email,phone,event_type,requested_service,event_date,event_time,venue,location,audience_size,budget,details) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    );
    $q->execute([
        $ref,
        $name,
        $org,
        $email,
        $phone,
        $type,
        $service,
        $date,
        $time ?: null,
        $venue,
        $location,
        $aud ?: null,
        $budget === "" ? null : $budget,
        $details ?: null,
    ]);
    json_response(["success" => true, "reference" => $ref], 201);
} catch (Throwable $e) {
    error_log("submit_booking: " . $e->getMessage());
    json_response(
        [
            "error" =>
                "We could not save your request right now. Please try again later.",
        ],
        500,
    );
}
