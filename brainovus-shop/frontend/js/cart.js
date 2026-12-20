let oldCart = JSON.parse(localStorage.getItem("cart")) || [];
let cart = [];
oldCart.forEach(product => {
    let existing = cart.find(p => String(p.id) === String(product.id));
    let quantity = Number(product.quantity) || 1;
    if (existing) {
        existing.quantity += quantity;
    } else {
        cart.push({
            ...product,
            quantity: quantity
        });
    }
});
localStorage.setItem("cart", JSON.stringify(cart));
const cartContainer = document.getElementById("cart-container");
const totalElement = document.getElementById("total");
const checkoutButton = document.getElementById("checkout-btn");
function displayCart() {
    cartContainer.innerHTML = "";
    cart.forEach(product => {
        const item = document.createElement("div");
        item.innerHTML = `
            <h3>${product.name}</h3>
            <p>Price: ${product.price} DT</p>
            <p>Quantity: ${product.quantity}</p>
            <button onclick="changeQuantity(${product.id}, -1)">-</button>
            <button onclick="changeQuantity(${product.id}, 1)">+</button>
            <p>Subtotal: ${product.price * product.quantity} DT</p>
            <button onclick="removeFromCart(${product.id})">
                Remove
            </button>
        `;
        cartContainer.appendChild(item);
    });
}
function calculateTotal() {
    let total = 0;
    cart.forEach(product => {
        total += product.price * product.quantity;
    });
    totalElement.textContent = "Total: " + total + " DT";
}
function removeFromCart(id) {
    cart = cart.filter(product => String(product.id) !== String(id));
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCart();
    calculateTotal();
}
function changeQuantity(id, amount) {
    let product = cart.find(p => String(p.id) === String(id));
    if (product) {
        product.quantity += amount;
        if (product.quantity <= 0) {
            removeFromCart(id);
            return;
        }
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCart();
    calculateTotal();
}
async function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }
    checkoutButton.disabled = true;
    try {
        const response = await fetch("../backend/orders/create_order.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                cart: cart
            })
        });
        const result = await response.json();
        if (!response.ok) {
            throw new Error(result.error || "Order failed");
        }
        alert(
            "Order confirmed!\n" +
            "Order ID: " + result.order_id + "\n" +
            "Total: " + result.total + " DT"
        );
        cart = [];
        localStorage.setItem("cart", JSON.stringify(cart));
        displayCart();
        calculateTotal();
    } catch (error) {
        alert("Error: " + error.message);
    } finally {
        checkoutButton.disabled = false;
    }
}
checkoutButton.addEventListener("click", checkout);
displayCart();
calculateTotal();
