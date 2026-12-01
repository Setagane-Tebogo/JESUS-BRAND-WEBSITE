<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
if (session_status() !== PHP_SESSION_ACTIVE) {
    session_name("jesus_brand_ADMIN");
    session_set_cookie_params([
        "httponly" => true,
        "secure" => isset($_SERVER["HTTPS"]) && $_SERVER["HTTPS"] !== "off",
        "samesite" => "Strict",
    ]);
    session_start();
}
function require_admin(): void
{
    if (empty($_SESSION["admin_id"])) {
        json_response(["error" => "Authentication required."], 401);
    }
}
function require_csrf(): void
{
    $token =
        (string) ($_SERVER["HTTP_X_CSRF_TOKEN"] ??
            ($_POST["csrf_token"] ?? ""));
    if (
        empty($_SESSION["csrf_token"]) ||
        !hash_equals($_SESSION["csrf_token"], $token)
    ) {
        json_response(
            ["error" => "Invalid security token. Refresh and try again."],
            403,
        );
    }
}
