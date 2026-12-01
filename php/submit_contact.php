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
$email = filter_var(
    trim((string) ($_POST["email"] ?? "")),
    FILTER_VALIDATE_EMAIL,
);
$subject = trim((string) ($_POST["subject"] ?? ""));
$message = trim((string) ($_POST["message"] ?? ""));
if (
    strlen($name) < 2 ||
    strlen($name) > 160 ||
    !$email ||
    strlen($subject) > 180 ||
    strlen($message) < 5 ||
    strlen($message) > 5000
) {
    json_response(
        ["error" => "Please check the required fields and try again."],
        422,
    );
}
try {
    $q = db()->prepare(
        "INSERT INTO contact_messages(full_name,email,subject,message) VALUES(?,?,?,?)",
    );
    $q->execute([$name, $email, $subject ?: null, $message]);
    json_response(["success" => true], 201);
} catch (Throwable $e) {
    error_log("submit_contact: " . $e->getMessage());
    json_response(
        [
            "error" =>
                "We could not save your message right now. Please try again later.",
        ],
        500,
    );
}
