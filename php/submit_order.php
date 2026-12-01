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
$phone = trim((string) ($_POST["phone"] ?? ""));
$address = trim((string) ($_POST["shipping_address"] ?? ""));
$items = json_decode((string) ($_POST["items"] ?? ""), true);
if (
    strlen($name) < 2 ||
    strlen($name) > 160 ||
    !$email ||
    strlen($phone) < 5 ||
    strlen($phone) > 40 ||
    strlen($address) < 5 ||
    strlen($address) > 1000 ||
    !is_array($items) ||
    !count($items) ||
    count($items) > 30
) {
    json_response(["error" => "Please check your order details."], 422);
}
try {
    $pdo = db();
    $pdo->beginTransaction();
    $lines = [];
    $total = 0.0;
    $lock = $pdo->prepare(
        "SELECT pv.id,pv.stock,p.name,p.price,pv.size,pv.colour FROM product_variants pv JOIN products p ON p.id=pv.product_id WHERE pv.id=? AND p.is_published=1 FOR UPDATE",
    );
    foreach ($items as $item) {
        $vid = filter_var($item["variant_id"] ?? null, FILTER_VALIDATE_INT);
        $qty = filter_var($item["quantity"] ?? null, FILTER_VALIDATE_INT);
        if (!$vid || !$qty || $qty < 1 || $qty > 25) {
            throw new DomainException("Invalid item details.");
        }
        $lock->execute([$vid]);
        $row = $lock->fetch();
        if (!$row || $row["stock"] < $qty) {
            throw new DomainException(
                "A selected product is no longer available in that quantity.",
            );
        }
        $row["quantity"] = $qty;
        $row["label"] = trim(
            ($row["size"] ?? "") . " " . ($row["colour"] ?? ""),
        );
        $total += (float) $row["price"] * $qty;
        $lines[] = $row;
    }
    $ref = "ORD-" . strtoupper(bin2hex(random_bytes(4)));
    $q = $pdo->prepare(
        "INSERT INTO orders(order_reference,full_name,email,phone,shipping_address,total) VALUES(?,?,?,?,?,?)",
    );
    $q->execute([
        $ref,
        $name,
        $email,
        $phone,
        $address,
        number_format($total, 2, ".", ""),
    ]);
    $orderId = (int) $pdo->lastInsertId();
    $itemQ = $pdo->prepare(
        "INSERT INTO order_items(order_id,variant_id,product_name,variant_label,quantity,unit_price) VALUES(?,?,?,?,?,?)",
    );
    $stockQ = $pdo->prepare(
        "UPDATE product_variants SET stock=stock-? WHERE id=? AND stock>=?",
    );
    foreach ($lines as $line) {
        $itemQ->execute([
            $orderId,
            $line["id"],
            $line["name"],
            $line["label"],
            $line["quantity"],
            $line["price"],
        ]);
        $stockQ->execute([$line["quantity"], $line["id"], $line["quantity"]]);
        if ($stockQ->rowCount() !== 1) {
            throw new DomainException(
                "Stock changed; please submit your order again.",
            );
        }
    }
    $pdo->commit();
    json_response(["success" => true, "reference" => $ref], 201);
} catch (DomainException $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    json_response(["error" => $e->getMessage()], 422);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    error_log("submit_order: " . $e->getMessage());
    json_response(
        [
            "error" =>
                "We could not save your order enquiry right now. Please try again later.",
        ],
        500,
    );
}
