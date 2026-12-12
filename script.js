const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 8500, emoji: "🎧", tag: "Popular" },
  { id: 2, name: "Smart Watch", category: "Electronics", price: 12500, emoji: "⌚", tag: "New" },
  { id: 3, name: "Classic Sneakers", category: "Fashion", price: 7200, emoji: "👟", tag: "" },
  { id: 4, name: "Everyday Backpack", category: "Accessories", price: 4900, emoji: "🎒", tag: "Popular" },
  { id: 5, name: "Bluetooth Speaker", category: "Electronics", price: 6400, emoji: "🔊", tag: "" },
  { id: 6, name: "Casual Hoodie", category: "Fashion", price: 5600, emoji: "🧥", tag: "New" },
  { id: 7, name: "Sunglasses", category: "Accessories", price: 2800, emoji: "🕶️", tag: "" },
  { id: 8, name: "Travel Bottle", category: "Accessories", price: 1900, emoji: "🥤", tag: "" }
];

let activeCategory = "All";
let cart = JSON.parse(localStorage.getItem("shopease-cart") || "[]");

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");
const cartPanel = document.getElementById("cartPanel");
const overlay = document.getElementById("overlay");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const toast = document.getElementById("toast");

function money(value) {
  return "Rs. " + value.toLocaleString("en-LK");
}

function renderProducts() {
  const search = document.getElementById("searchInput").value.trim().toLowerCase();
  const filtered = products.filter(product => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });

  if (!filtered.length) {
    productGrid.innerHTML = '<p class="empty-state">No products found. Try another search.</p>';
    return;
  }

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        ${product.tag ? `<span class="tag">${product.tag}</span>` : ""}
        <span aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <div class="product-bottom">
          <span class="price">${money(product.price)}</span>
          <button class="add-button" data-add="${product.id}">+ Add</button>
        </div>
      </div>
    </article>
  `).join("");
}

function saveCart() {
  localStorage.setItem("shopease-cart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });
  saveCart();
  showToast("Added to your cart!");
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => {
    const product = products.find(product => product.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  cartCount.textContent = count;
  cartTotal.textContent = money(total);

  if (!cart.length) {
    cartItems.innerHTML = '<p class="cart-empty">Your cart is empty.<br>Choose a product to get started.</p>';
    return;
  }

  cartItems.innerHTML = cart.map(item => {
    const product = products.find(product => product.id === item.id);
    if (!product) return "";
    return `<div class="cart-item">
      <div class="cart-item-emoji">${product.emoji}</div>
      <div><h4>${product.name} × ${item.quantity}</h4><small>${money(product.price * item.quantity)}</small></div>
      <button class="remove-item" data-remove="${product.id}">Remove</button>
    </div>`;
  }).join("");
}

function openCart() {
  cartPanel.classList.add("open");
  overlay.classList.add("show");
  cartPanel.setAttribute("aria-hidden", "false");
}
function closeCart() {
  cartPanel.classList.remove("open");
  overlay.classList.remove("show");
  cartPanel.setAttribute("aria-hidden", "true");
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

document.getElementById("filterRow").addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter-button").forEach(item => item.classList.toggle("active", item === button));
  renderProducts();
});

document.getElementById("searchInput").addEventListener("input", renderProducts);
productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});
cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  cart = cart.filter(item => item.id !== Number(button.dataset.remove));
  saveCart();
});
document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) showToast("Your cart is empty.");
  else showToast("Checkout is a demo feature for this project.");
});
document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });

document.getElementById("year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
