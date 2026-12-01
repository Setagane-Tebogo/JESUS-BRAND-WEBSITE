<?php
declare(strict_types=1);
require_once __DIR__ . "/auth.php";
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json_response(["error" => "Method not allowed."], 405);
}
$input = json_decode((string) file_get_contents("php://input"), true) ?: $_POST;
$email = filter_var(
    trim((string) ($input["email"] ?? "")),
    FILTER_VALIDATE_EMAIL,
);
$password = (string) ($input["password"] ?? "");
if (!$email || strlen($password) < 1 || strlen($password) > 200) {
    json_response(["error" => "Enter a valid email and password."], 422);
}
try {
    $q = db()->prepare(
        "SELECT id,name,email,password_hash FROM admins WHERE email=? AND is_active=1 LIMIT 1",
    );
    $q->execute([$email]);
    $admin = $q->fetch();
    if (!$admin || !password_verify($password, $admin["password_hash"])) {
        json_response(["error" => "Email or password is incorrect."], 401);
    }
    session_regenerate_id(true);
    $_SESSION["admin_id"] = $admin["id"];
    $_SESSION["admin_name"] = $admin["name"];
    $_SESSION["csrf_token"] = bin2hex(random_bytes(32));
    db()
        ->prepare("UPDATE admins SET last_login_at=NOW() WHERE id=?")
        ->execute([$admin["id"]]);
    json_response([
        "success" => true,
        "name" => $admin["name"],
        "csrf_token" => $_SESSION["csrf_token"],
    ]);
} catch (Throwable $e) {
    error_log("admin_login: " . $e->getMessage());
    json_response(["error" => "Sign in is temporarily unavailable."], 500);
}
