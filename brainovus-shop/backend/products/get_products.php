
<?php

require_once __DIR__ . "/../config/db.php";
header("Content-Type: application/json; charset=UTF-8");

try {

    $sql = "SELECT * FROM products";

    $stmt = $conn->prepare($sql);

    $stmt->execute();

    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($products);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "error" => $e->getMessage()
    ]);

}

?>
