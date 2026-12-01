<?php
declare(strict_types=1);
require_once __DIR__ . "/auth.php";
require_admin();
if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    json_response(["error" => "Method not allowed."], 405);
}
require_csrf();
$d = json_decode((string) file_get_contents("php://input"), true) ?? $_POST;
$product = filter_var($d["product_id"] ?? null, FILTER_VALIDATE_INT);
$size = trim((string) ($d["size"] ?? ""));
$colour = trim((string) ($d["colour"] ?? ""));
$sku = strtoupper(trim((string) ($d["sku"] ?? "")));
$stock = filter_var($d["stock"] ?? null, FILTER_VALIDATE_INT);
if (
    !$product ||
    !preg_match('/^[A-Z0-9-]{3,80}$/', $sku) ||
    strlen($size) > 50 ||
    strlen($colour) > 80 ||
    $stock === false ||
    $stock < 0
) {
    json_response(["error" => "Check variant values."], 422);
}
try {
    $q = db()->prepare(
        "INSERT INTO product_variants(product_id,sku,size,colour,stock) VALUES(?,?,?,?,?)",
    );
    $q->execute([$product, $sku, $size ?: null, $colour ?: null, $stock]);
    json_response(["success" => true, "id" => db()->lastInsertId()]);
} catch (Throwable $e) {
    error_log("save_variant: " . $e->getMessage());
    json_response(
        ["error" => "Variant could not be saved. Check product and SKU."],
        500,
    );
}
