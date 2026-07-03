const API_URL = 'https://dummyjson.com/products?limit=100';

let products = [];
let category = 'all';
let query = '';
let sort = 'default';
let cart = []; // { id, title, price, thumbnail, qty }

const productsEl = document.getElementById('products');
const loaderEl = document.getElementById('loader');
const errorEl = document.getElementById('error');
const searchEl = document.getElementById('search');
const sortEl = document.getElementById('sort');
const retryBtn = document.getElementById('retry');
const navLinks = document.querySelectorAll('.nav-link');
const sidebar = document.getElementById('sidebar');
const backdrop = document.getElementById('backdrop');
const hamburger = document.getElementById('hamburger');

// Cart elements
const cartEl = document.getElementById('cart');
const cartBtn = document.getElementById('cartBtn');
const cartClose = document.getElementById('cartClose');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const cartCountEl = document.getElementById('cartCount');

async function fetchProducts() {
    loaderEl.classList.remove('hidden');
    errorEl.classList.add('hidden');
    productsEl.innerHTML = '';

    try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error('Network response was not ok');
        const data = await res.json();
        products = data.products;
        loaderEl.classList.add('hidden');
        render();
    } catch (err) {
        console.error(err);
        loaderEl.classList.add('hidden');
        errorEl.classList.remove('hidden');
    }
}

function render() {
    // Search by name + filter by category
    let filtered = products.filter(p => {
        const matchCategory = category === 'all' || p.category === category;
        const matchQuery = p.title.toLowerCase().includes(query.toLowerCase());
        return matchCategory && matchQuery;
    });

    // Sort by price
    if (sort === 'low') {
        filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sort === 'high') {
        filtered = [...filtered].sort((a, b) => b.price - a.price);
    }

    if (filtered.length === 0) {
        productsEl.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:#888;padding:40px">No products found.</p>';
        return;
    }

    productsEl.innerHTML = filtered.map(p => `
        <div class="card">
            <img src="${p.thumbnail}" alt="${p.title}">
            <div class="category">${p.category}</div>
            <h3>${p.title}</h3>
            <div class="price">$${p.price}</div>
            <button class="add-btn" data-id="${p.id}">Add to cart</button>
        </div>
    `).join('');
}

/* ---------- Cart logic ---------- */

function addToCart(id) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty++;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            thumbnail: product.thumbnail,
            qty: 1
        });
    }
    renderCart();
}

function removeFromCart(id) {
    cart = cart.filter(i => i.id !== id);
    renderCart();
}

function cartTotal() {
    return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function cartCount() {
    return cart.reduce((sum, i) => sum + i.qty, 0);
}

function renderCart() {
    if (cart.length === 0) {
        cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    } else {
        cartItemsEl.innerHTML = cart.map(i => `
            <div class="cart-item">
                <img src="${i.thumbnail}" alt="${i.title}">
                <div class="cart-item-info">
                    <span class="cart-item-title">${i.title}</span>
                    <span class="cart-item-price">$${i.price} × ${i.qty}</span>
                </div>
                <button class="remove-btn" data-id="${i.id}">Remove</button>
            </div>
        `).join('');
    }

    cartTotalEl.textContent = '$' + cartTotal().toFixed(2);
    cartCountEl.textContent = cartCount();
}

function toggleCart(open) {
    cartEl.classList.toggle('open', open);
    backdrop.classList.toggle('show', open);
}

/* ---------- Events ---------- */

searchEl.addEventListener('input', e => {
    query = e.target.value;
    render();
});

sortEl.addEventListener('change', e => {
    sort = e.target.value;
    render();
});

// Add to cart (delegated)
productsEl.addEventListener('click', e => {
    const btn = e.target.closest('.add-btn');
    if (btn) addToCart(Number(btn.dataset.id));
});

// Remove from cart (delegated)
cartItemsEl.addEventListener('click', e => {
    const btn = e.target.closest('.remove-btn');
    if (btn) removeFromCart(Number(btn.dataset.id));
});

cartBtn.addEventListener('click', () => toggleCart(true));
cartClose.addEventListener('click', () => toggleCart(false));

function toggleSidebar(open) {
    sidebar.classList.toggle('open', open);
    backdrop.classList.toggle('show', open);
}

navLinks.forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        category = link.dataset.category;
        render();
        toggleSidebar(false);
    });
});

hamburger.addEventListener('click', () => toggleSidebar(true));
backdrop.addEventListener('click', () => {
    toggleSidebar(false);
    toggleCart(false);
});
retryBtn.addEventListener('click', fetchProducts);

fetchProducts();
renderCart();
