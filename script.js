const API_URL = 'https://dummyjson.com/products?limit=100';

let products = [];
let category = 'all';
let query = '';

const productsEl = document.getElementById('products');
const loaderEl = document.getElementById('loader');
const errorEl = document.getElementById('error');
const searchEl = document.getElementById('search');
const retryBtn = document.getElementById('retry');
const navLinks = document.querySelectorAll('.nav-link');
const sidebar = document.getElementById('sidebar');
const backdrop = document.getElementById('backdrop');
const hamburger = document.getElementById('hamburger');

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
    const filtered = products.filter(p => {
        const matchCategory = category === 'all' || p.category === category;
        const matchQuery = p.title.toLowerCase().includes(query.toLowerCase());
        return matchCategory && matchQuery;
    });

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
        </div>
    `).join('');
}

searchEl.addEventListener('input', e => {
    query = e.target.value;
    render();
});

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
backdrop.addEventListener('click', () => toggleSidebar(false));
retryBtn.addEventListener('click', fetchProducts);

fetchProducts();
