<?php
declare(strict_types=1);
require_once __DIR__ . "/auth.php";
require_admin();
json_response([
    "success" => true,
    "name" => $_SESSION["admin_name"] ?? "Administrator",
    "csrf_token" => $_SESSION["csrf_token"] ?? "",
]);
