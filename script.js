
const products = [
  { id: 1, name: "Blush Bloom Earrings", price: 599, category: "Earrings", symbol: "✿", tag: "BESTSELLER" },
  { id: 2, name: "Golden Hour Hoops", price: 449, category: "Earrings", symbol: "◉", tag: "POPULAR" },
  { id: 3, name: "Pearl Garden Hair Pin", price: 349, category: "Hair Accessories", symbol: "❀", tag: "" },
  { id: 4, name: "Petal Party Set", price: 899, category: "Floral Jewellery", symbol: "✿", tag: "SPECIAL" },
  { id: 5, name: "Rose Muse Studs", price: 399, category: "Earrings", symbol: "✧", tag: "" },
  { id: 6, name: "Pearl Twist Hair Band", price: 499, category: "Hair Accessories", symbol: "❋", tag: "" },
  { id: 7, name: "Daisy Dream Set", price: 749, category: "Floral Jewellery", symbol: "❀", tag: "POPULAR" },
  { id: 8, name: "Classic Gold Drops", price: 549, category: "Earrings", symbol: "◇", tag: "" }
];

const CART_KEY = "createora-cart-v1";
let cart = loadCart();
let activeCategory = "All";
let searchTerm = "";

const $ = (selector) => document.querySelector(selector);

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatPrice(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

function showToast(message) {
  const toast = $("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function renderProducts() {
  const grid = $("#productGrid");
  if (!grid) return;

  const filtered = products.filter(product => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  const count = $("#productCount");
  if (count) count.textContent = `${filtered.length} products`;

  if (!filtered.length) {
    grid.innerHTML = '<p class="empty-cart">No products found. Try another search.</p>';
    return;
  }

  grid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <span class="product-placeholder">${product.symbol}</span>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <div class="product-price">${formatPrice(product.price)}</div>
        <div class="product-category">${product.category}</div>
        <button class="add-button" data-add="${product.id}">ADD TO BAG +</button>
      </div>
    </article>
  `).join("");
}

function updateCartCount() {
  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  if ($("#cartCount")) $("#cartCount").textContent = total;
  if ($("#drawerCount")) $("#drawerCount").textContent = total;
}

function renderCart() {
  const container = $("#cartItems");
  if (!container) return;

  updateCartCount();

  if (!cart.length) {
    container.innerHTML = '<div class="empty-cart">Your bag is waiting for something beautiful.</div>';
    if ($("#cartSubtotal")) $("#cartSubtotal").textContent = formatPrice(0);
    if ($("#checkoutButton")) $("#checkoutButton").disabled = true;
    return;
  }

  let subtotal = 0;

  container.innerHTML = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";
    subtotal += product.price * item.quantity;

    return `
      <div class="cart-item">
        <div class="cart-item-art">${product.symbol}</div>
        <div>
          <h4>${product.name}</h4>
          <p>${formatPrice(product.price)}</p>
          <div class="quantity-controls">
            <button data-quantity="${product.id}" data-change="-1">−</button>
            <span>${item.quantity}</span>
            <button data-quantity="${product.id}" data-change="1">+</button>
          </div>
        </div>
        <button class="remove-item" data-remove="${product.id}">Remove</button>
      </div>
    `;
  }).join("");

  if ($("#cartSubtotal")) $("#cartSubtotal").textContent = formatPrice(subtotal);
  if ($("#checkoutButton")) $("#checkoutButton").disabled = false;
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, quantity: 1 });

  saveCart();
  renderCart();
  showToast(`${product.name} added to your bag`);
}

function changeQuantity(id, change) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    cart = cart.filter(entry => entry.id !== id);
  }

  saveCart();
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

function openCart() {
  $("#cartDrawer")?.classList.add("open");
  $("#drawerBackdrop")?.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  $("#cartDrawer")?.classList.remove("open");
  $("#drawerBackdrop")?.classList.remove("open");
  document.body.style.overflow = "";
}

function checkoutWhatsApp() {
  if (!cart.length) return;

  const number = String(window.CREATEORA_CONFIG?.whatsappNumber || "").replace(/\D/g, "");
  if (!number) {
    showToast("WhatsApp number is not configured yet.");
    return;
  }

  let total = 0;
  const lines = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";
    total += product.price * item.quantity;
    return `${product.name} x ${item.quantity} = ${formatPrice(product.price * item.quantity)}`;
  }).filter(Boolean);

  const message = [
    "Hello Createora! I would like to place an order:",
    "",
    ...lines,
    "",
    `Subtotal: ${formatPrice(total)}`,
    "",
    "Please confirm availability and delivery details."
  ].join("\n");

  window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, "_blank");
}

function setCategory(category) {
  activeCategory = category;
  document.querySelectorAll(".filter-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.category === category);
  });
  renderProducts();
}

/* PRODUCT AND CART EVENTS */
$("#productGrid")?.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

$("#cartItems")?.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");

  if (quantityButton) {
    changeQuantity(
      Number(quantityButton.dataset.quantity),
      Number(quantityButton.dataset.change)
    );
  }

  if (removeButton) removeFromCart(Number(removeButton.dataset.remove));
});

$("#filterButtons")?.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (button) setCategory(button.dataset.category);
});

document.querySelectorAll("[data-filter]").forEach(card => {
  card.addEventListener("click", () => {
    setCategory(card.dataset.filter);
  });
});

$("#cartToggle")?.addEventListener("click", openCart);
$("#closeCart")?.addEventListener("click", closeCart);
$("#drawerBackdrop")?.addEventListener("click", closeCart);
$("#checkoutButton")?.addEventListener("click", checkoutWhatsApp);

/* SEARCH */
$("#searchToggle")?.addEventListener("click", () => {
  $("#searchPanel")?.classList.toggle("open");
  $("#searchInput")?.focus();
});

$("#closeSearch")?.addEventListener("click", () => {
  $("#searchPanel")?.classList.remove("open");
});

$("#searchInput")?.addEventListener("input", event => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderProducts();
});

/* MOBILE MENU */
$("#menuToggle")?.addEventListener("click", () => {
  $("#mainNav")?.classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(link => {
  link.addEventListener("click", () => $("#mainNav")?.classList.remove("open"));
});

/* NEWSLETTER */
$("#newsletterForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const email = $("#newsletterEmail")?.value.trim();
  if (!email) return;

  if ($("#newsletterMessage")) {
    $("#newsletterMessage").textContent = "Thank you! Newsletter sign-up is not connected yet.";
  }
  event.target.reset();
});

/* SCROLL-BASED FLOWER TO JEWELLERY TRANSFORMATION */
const journeyStages = [
  {
    title: "A flower becomes<br><em>something beautiful.</em>",
    description: "Every beautiful creation starts with one little bloom.",
    step: "01 / 04",
    object: "object-flower"
  },
  {
    title: "A bloom becomes<br><em>beautiful earrings.</em>",
    description: "A little floral detail that makes every look special.",
    step: "02 / 04",
    object: "object-earrings"
  },
  {
    title: "Beauty takes the shape<br>of a <em>bangle.</em>",
    description: "Golden details and delicate floral inspiration.",
    step: "03 / 04",
    object: "object-bangle"
  },
  {
    title: "The final touch<br><em>a beautiful necklace.</em>",
    description: "One little bloom becomes a piece to remember.",
    step: "04 / 04",
    object: "object-necklace"
  }
];

function updateJourney() {
  const section = $("#jewelleryJourney");
  if (!section) return;

  const total = section.offsetHeight - window.innerHeight;
  if (total <= 0) return;

  const rect = section.getBoundingClientRect();
  const travelled = Math.max(0, Math.min(total, -rect.top));
  const progress = travelled / total;

  const stageIndex = Math.min(3, Math.floor(progress * 4));
  const stage = journeyStages[stageIndex];

  document.querySelectorAll(".journey-object").forEach(object => {
    object.classList.toggle("active", object.classList.contains(stage.object));
  });

  const title = $("#journeyTitle");
  const description = $("#journeyDescription");
  const step = $("#journeyStep");

  if (title && title.innerHTML !== stage.title) title.innerHTML = stage.title;
  if (description && description.textContent !== stage.description) {
    description.textContent = stage.description;
  }
  if (step && step.textContent !== stage.step) step.textContent = stage.step;
}

let journeyFrame = null;
window.addEventListener("scroll", () => {
  if (journeyFrame !== null) return;
  journeyFrame = requestAnimationFrame(() => {
    updateJourney();
    journeyFrame = null;
  });
}, { passive: true });

window.addEventListener("resize", updateJourney);

/* INITIALISE */
if ($("#year")) $("#year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
updateJourney();
