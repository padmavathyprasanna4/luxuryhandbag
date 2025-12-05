// ===== GLOBAL STATE =====
let products = [];
let cart = [];
let wishlist = []; // ❤️ wishlist product IDs

// filter/sort state (used mainly on shop.html)
let searchTerm = "";
let selectedPrice = "";
let selectedMaterial = "";
let selectedColor = "";
let sortOption = "best";

// ===== HELPERS =====
function formatMoney(v) {
  return "₹" + Number(v).toFixed(2);
}

function updateCartBadge() {
  const badge = document.getElementById("cart-count-badge");
  if (!badge) return;
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
  badge.textContent = totalQty;
}

function findProduct(id) {
  return products.find((p) => p.id === id);
}

function buildStars(r) {
  const full = Math.floor(r);
  const half = r - full >= 0.5;
  let s = "";
  for (let i = 0; i < full; i++) s += "★";
  if (half) s += "☆";
  while (s.length < 5) s += "☆";
  return s;
}

// ===== RENDER PRODUCTS – USED ON ALL PAGES =====
function renderProducts(list) {
  const grid = document.getElementById("product-grid");
  if (!grid) return; // index.html / shop.html / ourproduct.html must have this

  grid.innerHTML = "";

  if (list.length === 0) {
    grid.innerHTML =
      '<p class="text-muted">No products match your filters.</p>';
    return;
  }

  // how many columns? (2 for shop, 3 for ourproducts/index)
  const colsAttr = grid.dataset.cols;
  const colClass =
    colsAttr === "3" ? "col-12 col-md-4" : "col-12 col-md-6";

  // optional limit (index.html wants only 6 products)
  const limitAttr = grid.dataset.limit;
  const limit = limitAttr ? Number(limitAttr) : list.length;
  const useList = list.slice(0, limit);

  useList.forEach((p) => {
    const col = document.createElement("div");
    col.className = colClass;

    const isInWishlist = wishlist.includes(p.id);

    const card = document.createElement("div");
    card.className = "card product-card h-100 text-center";

    card.innerHTML = `
      <button
        class="wishlist-btn ${isInWishlist ? "active" : ""}"
        type="button"
        data-id="${p.id}"
      >
        <i class="bi ${isInWishlist ? "bi-heart-fill" : "bi-heart"}"></i>
      </button>

      <img src="${p.image}" alt="${p.name}" class="card-img-top mx-auto">

      <div class="card-body d-flex flex-column">
        <h6 class="card-title mb-2">${p.name}</h6>
        <div class="mb-1">
          <span class="price-new">${formatMoney(p.price)}</span>
          <span class="price-old">${formatMoney(p.oldPrice)}</span>
        </div>
        <div class="mb-3">
          <span class="rating-stars">${buildStars(p.rating)}</span>
          <span class="text-muted small ms-1">(${p.reviews})</span>
        </div>
        <div class="mt-auto">
          <button class="btn-add w-20" data-id="${p.id}">
            Add to cart
          </button>
        </div>
      </div>
    `;

    const addBtn = card.querySelector(".btn-add");
    addBtn.addEventListener("click", () => {
      addToCart(p.id);
      if (cartOffcanvas) cartOffcanvas.show();
    });

    col.appendChild(card);
    grid.appendChild(col);
  });
}

// ===== FILTERS + SORT (shop.html) =====
function applyFiltersAndRender() {
  let list = products.slice();

  if (searchTerm.trim() !== "") {
    const term = searchTerm.toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        (p.material && p.material.toLowerCase().includes(term)) ||
        (p.color && p.color.toLowerCase().includes(term))
    );
  }

  if (selectedPrice) {
    const [min, max] = selectedPrice.split("-").map(Number);
    list = list.filter((p) => p.price >= min && p.price <= max);
  }

  if (selectedMaterial) {
    list = list.filter((p) => p.material === selectedMaterial);
  }

  if (selectedColor) {
    list = list.filter((p) => p.color === selectedColor);
  }

  if (sortOption === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (sortOption === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  } else if (sortOption === "best") {
    list.sort((a, b) => b.rating - a.rating);
  }

  renderProducts(list);
}

// ===== CART =====
function addToCart(productId) {
  const existing = cart.find((c) => c.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    const prod = findProduct(productId);
    if (!prod) return;
    cart.push({
      id: prod.id,
      name: prod.name,
      price: prod.price,
      image: prod.image,
      qty: 1,
    });
  }
  renderCart();
}

function changeQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter((c) => c.id !== id);
  renderCart();
}

function renderCart() {
  const container = document.getElementById("cart-items");
  if (!container) return;
  container.innerHTML = "";
  let total = 0;

  if (cart.length === 0) {
    container.innerHTML =
      '<p class="text-muted small">Your cart is empty.</p>';
  }

  cart.forEach((item) => {
    const line = document.createElement("div");
    line.className = "d-flex align-items-center mb-3";

    const itemTotal = item.price * item.qty;
    total += itemTotal;

    line.innerHTML = `
      <img src="${item.image}" class="cart-item-img me-3" alt="${item.name}">
      <div class="flex-grow-1">
        <div class="fw-semibold small">${item.name}</div>
        <div class="text-muted small mb-2">${formatMoney(item.price)}</div>
        <div class="d-inline-flex align-items-center gap-2">
          <button class="cart-qty-btn btn-minus" data-id="${item.id}">
            <i class="bi bi-dash"></i>
          </button>
          <span class="small">${item.qty}</span>
          <button class="cart-qty-btn btn-plus" data-id="${item.id}">
            <i class="bi bi-plus"></i>
          </button>
        </div>
      </div>
      <div class="text-end">
        <div class="small fw-semibold mb-2">${formatMoney(itemTotal)}</div>
        <button class="btn btn-link text-danger p-0 small btn-remove" data-id="${item.id}">
          <i class="bi bi-trash"></i>
        </button>
      </div>
    `;

    container.appendChild(line);
  });

  const totalEl = document.getElementById("cart-total");
  const savingEl = document.getElementById("cart-saving");
  if (totalEl) totalEl.textContent = formatMoney(total);
  if (savingEl)
    savingEl.textContent =
      total > 1500 ? "You save ₹1,500 on this order." : "";

  updateCartBadge();
}

// ===== CART BUTTON DELEGATION =====
const cartItemsEl = document.getElementById("cart-items");
if (cartItemsEl) {
  cartItemsEl.addEventListener("click", (e) => {
    const minusBtn = e.target.closest(".btn-minus");
    const plusBtn = e.target.closest(".btn-plus");
    const removeBtn = e.target.closest(".btn-remove");

    if (minusBtn) {
      changeQty(Number(minusBtn.dataset.id), -1);
    } else if (plusBtn) {
      changeQty(Number(plusBtn.dataset.id), 1);
    } else if (removeBtn) {
      removeFromCart(Number(removeBtn.dataset.id));
    }
  });
}

// ===== OFFCANVAS + MODALS =====
const cartOffcanvasEl = document.getElementById("cartOffcanvas");
const cartOffcanvas = cartOffcanvasEl
  ? new bootstrap.Offcanvas(cartOffcanvasEl)
  : null;

const btnOpenCartHeader = document.getElementById("btnOpenCartHeader");
if (btnOpenCartHeader && cartOffcanvas) {
  btnOpenCartHeader.addEventListener("click", () => cartOffcanvas.show());
}

const checkoutModalEl = document.getElementById("checkoutModal");
const paymentModalEl = document.getElementById("paymentModal");
const checkoutModal = checkoutModalEl
  ? new bootstrap.Modal(checkoutModalEl)
  : null;
const paymentModal = paymentModalEl
  ? new bootstrap.Modal(paymentModalEl)
  : null;

const btnProceedCheckout = document.getElementById("btnProceedCheckout");
if (btnProceedCheckout && checkoutModal) {
  btnProceedCheckout.addEventListener("click", () => {
    if (cart.length === 0) return;
    renderCheckoutSummary();
    if (cartOffcanvas) cartOffcanvas.hide();
    checkoutModal.show();
  });
}

function renderCheckoutSummary() {
  const list = document.getElementById("checkout-summary-items");
  const totalEl = document.getElementById("checkout-summary-total");
  if (!list || !totalEl) return;
  list.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    const lineTotal = item.price * item.qty;
    total += lineTotal;
    const row = document.createElement("div");
    row.className =
      "d-flex justify-content-between align-items-center mb-1";
    row.innerHTML = `
      <span class="small">${item.name} × ${item.qty}</span>
      <span class="small fw-semibold">${formatMoney(lineTotal)}</span>
    `;
    list.appendChild(row);
  });

  totalEl.textContent = formatMoney(total);
}

const checkoutForm = document.getElementById("checkoutForm");
if (checkoutForm && checkoutModal && paymentModal) {
  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    checkoutModal.hide();
    renderPaymentSummary();
    paymentModal.show();
  });
}

function renderPaymentSummary() {
  const list = document.getElementById("payment-summary-items");
  const totalEl = document.getElementById("payment-total");
  const btnPayAmount = document.getElementById("btnPayAmount");
  if (!list || !totalEl || !btnPayAmount) return;

  list.innerHTML = "";
  let total = 0;

  cart.forEach((item) => {
    const lineTotal = item.price * item.qty;
    total += lineTotal;
    const row = document.createElement("div");
    row.className =
      "d-flex justify-content-between align-items-center mb-1";
    row.innerHTML = `
      <span class="small">${item.name} × ${item.qty}</span>
      <span class="small fw-semibold">${formatMoney(lineTotal)}</span>
    `;
    list.appendChild(row);
  });

  totalEl.textContent = formatMoney(total);
  btnPayAmount.textContent = formatMoney(total);
}

const btnPay = document.getElementById("btnPay");
if (btnPay) {
  btnPay.addEventListener("click", () => {
    const success = document.getElementById("paymentSuccess");
    if (success) success.classList.remove("d-none");
  });
}

// ===== SEARCH / FILTER CONTROLS (if present) =====
const searchInputEl = document.getElementById("searchInput");
if (searchInputEl) {
  searchInputEl.addEventListener("input", (e) => {
    searchTerm = e.target.value;
    applyFiltersAndRender();
  });
}

const searchBtnEl = document.getElementById("searchBtn");
if (searchBtnEl && searchInputEl) {
  searchBtnEl.addEventListener("click", () => {
    searchTerm = searchInputEl.value;
    applyFiltersAndRender();
  });
}

const sortSelectEl = document.getElementById("sortSelect");
if (sortSelectEl) {
  sortSelectEl.addEventListener("change", (e) => {
    sortOption = e.target.value;
    applyFiltersAndRender();
  });
}

const filterPriceEl = document.getElementById("filterPrice");
if (filterPriceEl) {
  filterPriceEl.addEventListener("change", (e) => {
    selectedPrice = e.target.value;
    applyFiltersAndRender();
  });
}

const filterMaterialEl = document.getElementById("filterMaterial");
if (filterMaterialEl) {
  filterMaterialEl.addEventListener("change", (e) => {
    selectedMaterial = e.target.value;
    applyFiltersAndRender();
  });
}

const filterColorEl = document.getElementById("filterColor");
if (filterColorEl) {
  filterColorEl.addEventListener("change", (e) => {
    selectedColor = e.target.value;
    applyFiltersAndRender();
  });
}

// ===== GLOBAL WISHLIST CLICK HANDLER (works on ALL pages) =====
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".wishlist-btn");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  if (!id) return;

  if (wishlist.includes(id)) {
    wishlist = wishlist.filter((w) => w !== id);
    btn.classList.remove("active");
  } else {
    wishlist.push(id);
    btn.classList.add("active");
  }

  const icon = btn.querySelector("i");
  if (!icon) return;

  if (btn.classList.contains("active")) {
    icon.classList.remove("bi-heart");
    icon.classList.add("bi-heart-fill");
  } else {
    icon.classList.remove("bi-heart-fill");
    icon.classList.add("bi-heart");
  }
});

// ===== LOAD PRODUCTS FROM JSON =====
fetch("shop.json")
  .then((res) => res.json())
  .then((data) => {
    products = data;
    applyFiltersAndRender();
  })
  .catch((err) => console.error("Error loading shop.json", err));

// ===== OPTIONAL: COPY COUPON =====
function copyCoupon(code) {
  let text = document.getElementById("code-" + code).innerText;

  navigator.clipboard.writeText(text).then(() => alert("Copied: " + text));
}
