const container = document.getElementById("products-container");
fetch("../backend/products/get_products.php")
    .then(response => {
        if (!response.ok) {
            throw new Error("Erreur serveur");
        }
        return response.json();
    })
    .then(products => {
        container.innerHTML = "";

        products.forEach(product => {
            const card = document.createElement("div");
            card.className = "col-md-4 mb-4";

            card.innerHTML = `
                <div class="card h-100 shadow-sm border-0">
                    <img
                        src="images/${product.image}"
                        class="card-img-top"
                        alt="${product.name}"
                        style="height:220px; object-fit:contain; padding:15px;"
                    >
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title fw-bold">${product.name}</h5>
                        <p class="card-text text-secondary">${product.description}</p>
                        <h5 class="fw-bold mt-auto mb-3">${product.price} DT</h5>
                        <button class="btn btn-dark w-100"
                            onclick="addToCart(${product.id})">
                            Add to Cart
                        </button>
                    </div>
                </div>
            `;

            container.appendChild(card);
        });
    })
    .catch(error => {
        console.error(error);
        container.innerHTML = "<p class='text-danger'>Unable to load products.</p>";
    });

function addToCart(id) {
    let cart = JSON.parse(localStorage.getItem("cart")) || [];

    fetch("../backend/products/get_products.php")
        .then(response => response.json())
        .then(products => {
            const product = products.find(p => p.id == id);
            if (!product) return;

            const existingProduct = cart.find(p => p.id == id);

            if (existingProduct) {
                existingProduct.quantity++;
            } else {
                cart.push({ ...product, quantity: 1 });
            }

            localStorage.setItem("cart", JSON.stringify(cart));
            alert("Product added to cart!");
        })
        .catch(error => console.error(error));
}
