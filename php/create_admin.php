<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
// Run once from a trusted local terminal: php php/create_admin.php name@example.com "Display Name"
if (PHP_SAPI !== "cli") {
    http_response_code(404);
    exit();
}
$email = filter_var($argv[1] ?? "", FILTER_VALIDATE_EMAIL);
$name = trim((string) ($argv[2] ?? "Jesus Brand Administrator"));
if (!$email) {
    fwrite(
        STDERR,
        "Usage: php php/create_admin.php admin@example.com \"Admin Name\"\n",
    );
    exit(2);
}
$password = readline(
    "Choose a strong admin password (hidden input is not available in this shell): ",
);
if (strlen($password) < 12) {
    fwrite(STDERR, "Password must contain at least 12 characters.\n");
    exit(2);
}
try {
    $q = db()->prepare(
        "INSERT INTO admins(name,email,password_hash) VALUES(?,?,?)",
    );
    $q->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
    fwrite(
        STDOUT,
        "Administrator created for {$email}. Remove create_admin.php after setup.\n",
    );
} catch (Throwable $e) {
    fwrite(
        STDERR,
        "Could not create administrator (email may already exist).\n",
    );
    exit(1);
}
