
<?php

require_once __DIR__ . "/../config/db.php";

header("Content-Type: application/json; charset=UTF-8");

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data["cart"]) || !is_array($data["cart"]) || empty($data["cart"])) {
    http_response_code(400);
    echo json_encode(["error" => "Cart is empty"]);
    exit;
}

try {

    $conn->beginTransaction();

    $total = 0;
    $orderProducts = [];

    foreach ($data["cart"] as $item) {

        $productId = (int) $item["id"];
        $quantity = (int) $item["quantity"];

        if ($productId <= 0 || $quantity <= 0) {
            throw new Exception("Invalid product or quantity");
        }

        $stmt = $conn->prepare(
            "SELECT id, price FROM products WHERE id = ?"
        );

        $stmt->execute([$productId]);

        $product = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$product) {
            throw new Exception("Product not found");
        }

        $price = (float) $product["price"];

        $total += $price * $quantity;

        $orderProducts[] = [
            "id" => $productId,
            "quantity" => $quantity,
            "price" => $price
        ];
    }

    $stmt = $conn->prepare(
        "INSERT INTO orders (total_amount) VALUES (?)"
    );

    $stmt->execute([$total]);

    $orderId = $conn->lastInsertId();

    foreach ($orderProducts as $product) {

        $stmt = $conn->prepare(
            "INSERT INTO order_details
            (order_id, product_id, quantity, unit_price)
            VALUES (?, ?, ?, ?)"
        );

        $stmt->execute([
            $orderId,
            $product["id"],
            $product["quantity"],
            $product["price"]
        ]);
    }

    $conn->commit();

    echo json_encode([
        "success" => true,
        "message" => "Order created successfully",
        "order_id" => $orderId,
        "total" => $total
    ]);

} catch (Throwable $e) {

    if ($conn->inTransaction()) {
        $conn->rollBack();
    }

    http_response_code(500);

    echo json_encode([
        "error" => $e->getMessage()
    ]);
}

?>
