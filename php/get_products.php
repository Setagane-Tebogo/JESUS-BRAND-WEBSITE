<?php
declare(strict_types=1);
require_once __DIR__ . "/../config/database.php";
try {
    $pdo = db();
    if (isset($_GET["id"])) {
        $s = $pdo->prepare(
            "SELECT id,name,slug,description,price,image_path FROM products WHERE id=? AND is_published=1",
        );
        $s->execute([(int) $_GET["id"]]);
        $p = $s->fetch();
        if (!$p) {
            json_response(["error" => "Product not found."], 404);
        }
        $v = $pdo->prepare(
            "SELECT id,sku,size,colour,stock FROM product_variants WHERE product_id=? ORDER BY id",
        );
        $v->execute([$p["id"]]);
        $p["variants"] = $v->fetchAll();
        json_response(["product" => $p]);
    }
    $rows = $pdo
        ->query(
            "SELECT id,name,slug,description,price,image_path FROM products WHERE is_published=1 ORDER BY id DESC",
        )
        ->fetchAll();
    $s = $pdo->prepare(
        "SELECT id,sku,size,colour,stock FROM product_variants WHERE product_id=? ORDER BY id",
    );
    foreach ($rows as &$p) {
        $s->execute([$p["id"]]);
        $p["variants"] = $s->fetchAll();
    }
    unset($p);
    json_response(["products" => $rows]);
} catch (Throwable $e) {
    error_log("get_products: " . $e->getMessage());
    json_response(["error" => "Products are temporarily unavailable."], 500);
}
