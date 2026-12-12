
const productForm = document.getElementById('product-form');
const productList = document.getElementById('product-list');
const message = document.getElementById('message');

async function loadDashboard() {
    try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to load products');

        const products = await response.json();

        document.getElementById('total-products').textContent =
            products.length;

        document.getElementById('total-stock').textContent =
            products.reduce((sum, product) => sum + product.quantity, 0);

        document.getElementById('low-stock').textContent =
            products.filter(product => product.quantity <= 5).length;

        productList.replaceChildren();

        products.forEach(product => {
            const row = document.createElement('tr');

            [
                product.id,
                product.name,
                product.category,
                product.quantity,
                product.price.toLocaleString()
            ].forEach(value => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.appendChild(cell);
            });

            const actions = document.createElement('td');

            const editButton = document.createElement('button');
            editButton.textContent = 'Edit';
            editButton.className = 'action-button edit-button';
            editButton.addEventListener('click', () => editProduct(product));

            const deleteButton = document.createElement('button');
            deleteButton.textContent = 'Delete';
            deleteButton.className = 'action-button delete-button';
            deleteButton.addEventListener('click', () => deleteProduct(product.id));

            actions.append(editButton, deleteButton);
            row.appendChild(actions);
            productList.appendChild(row);
        });

    } catch (error) {
        message.textContent = error.message;
    }
}

productForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const product = {
        name: document.getElementById('name').value.trim(),
        category: document.getElementById('category').value.trim(),
        quantity: Number(document.getElementById('quantity').value),
        price: Number(document.getElementById('price').value)
    };

    try {
        const response = await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message);

        productForm.reset();
        message.textContent = 'Product added successfully!';
        await loadDashboard();

    } catch (error) {
        message.textContent = error.message;
    }
});

async function editProduct(product) {
    const name = prompt('Product name:', product.name);
    if (name === null) return;

    const category = prompt('Category:', product.category);
    if (category === null) return;

    const quantityText = prompt('Quantity:', product.quantity);
    if (quantityText === null) return;

    const priceText = prompt('Price:', product.price);
    if (priceText === null) return;

    const quantity = Number(quantityText);
    const price = Number(priceText);

    if (
        !name.trim() || !category.trim() ||
        !Number.isInteger(quantity) || quantity < 0 ||
        !Number.isFinite(price) || price < 0
    ) {
        message.textContent = 'Please enter valid product details.';
        return;
    }

    try {
        const response = await fetch(`/api/products/${product.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, category, quantity, price })
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message);

        message.textContent = 'Product updated successfully!';
        await loadDashboard();

    } catch (error) {
        message.textContent = error.message;
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
        const response = await fetch(`/api/products/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message);

        message.textContent = 'Product deleted successfully!';
        await loadDashboard();

    } catch (error) {
        message.textContent = error.message;
    }
}

loadDashboard();
