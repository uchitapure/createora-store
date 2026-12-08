
/* ==========================================
   CREATEORA - COMPLETE WEBSITE JAVASCRIPT
   Products + Cart + Search + WhatsApp
   Scrolling Flower-to-Jewellery Journey
========================================== */

/* ==========================================
   1. PRODUCT DATABASE
========================================== */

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

const $ = selector => document.querySelector(selector);


/* ==========================================
   2. BASIC FUNCTIONS
========================================== */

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

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2200);
}


/* ==========================================
   3. PRODUCT DISPLAY
========================================== */

function renderProducts() {
  const grid = $("#productGrid");
  if (!grid) return;

  const filtered = products.filter(product => {
    const matchesCategory =
      activeCategory === "All" ||
      product.category === activeCategory;

    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  if ($("#productCount")) {
    $("#productCount").textContent = `${filtered.length} products`;
  }

  if (!filtered.length) {
    grid.innerHTML =
      '<p class="empty-cart">No products found. Try another search.</p>';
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

        <button class="add-button" data-add="${product.id}">
          ADD TO BAG +
        </button>
      </div>
    </article>
  `).join("");
}


/* ==========================================
   4. SHOPPING CART
========================================== */

function updateCartCount() {
  const total = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  if ($("#cartCount")) {
    $("#cartCount").textContent = total;
  }

  if ($("#drawerCount")) {
    $("#drawerCount").textContent = total;
  }
}

function renderCart() {
  const container = $("#cartItems");
  if (!container) return;

  updateCartCount();

  if (!cart.length) {
    container.innerHTML =
      '<div class="empty-cart">Your bag is waiting for something beautiful.</div>';

    if ($("#cartSubtotal")) {
      $("#cartSubtotal").textContent = formatPrice(0);
    }

    if ($("#checkoutButton")) {
      $("#checkoutButton").disabled = true;
    }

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

        <button class="remove-item" data-remove="${product.id}">
          Remove
        </button>
      </div>
    `;
  }).join("");

  if ($("#cartSubtotal")) {
    $("#cartSubtotal").textContent = formatPrice(subtotal);
  }

  if ($("#checkoutButton")) {
    $("#checkoutButton").disabled = false;
  }
}

function addToCart(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id, quantity: 1 });
  }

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


/* ==========================================
   5. WHATSAPP CHECKOUT
========================================== */

function checkoutWhatsApp() {
  if (!cart.length) return;

  const number = String(
    window.CREATEORA_CONFIG?.whatsappNumber || ""
  ).replace(/\D/g, "");

  if (!number) {
    showToast("WhatsApp number is not configured.");
    return;
  }

  let total = 0;

  const lines = cart.map(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return "";

    const itemTotal = product.price * item.quantity;
    total += itemTotal;

    return `${product.name} x ${item.quantity} = ${formatPrice(itemTotal)}`;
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

  window.open(
    `https://wa.me/${number}?text=${encodeURIComponent(message)}`,
    "_blank"
  );
}


/* ==========================================
   6. CATEGORY FILTERS
========================================== */

function setCategory(category) {
  activeCategory = category;

  document.querySelectorAll(".filter-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === category
    );
  });

  renderProducts();
}

$("#filterButtons")?.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");

  if (button) {
    setCategory(button.dataset.category);
  }
});

document.querySelectorAll("[data-filter]").forEach(card => {
  card.addEventListener("click", () => {
    setCategory(card.dataset.filter);
  });
});


/* ==========================================
   7. PRODUCT AND CART EVENTS
========================================== */

$("#productGrid")?.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");

  if (button) {
    addToCart(Number(button.dataset.add));
  }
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

  if (removeButton) {
    removeFromCart(Number(removeButton.dataset.remove));
  }
});

$("#cartToggle")?.addEventListener("click", openCart);
$("#closeCart")?.addEventListener("click", closeCart);
$("#drawerBackdrop")?.addEventListener("click", closeCart);
$("#checkoutButton")?.addEventListener("click", checkoutWhatsApp);


/* ==========================================
   8. SEARCH
========================================== */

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


/* ==========================================
   9. MOBILE NAVIGATION
========================================== */

$("#menuToggle")?.addEventListener("click", () => {
  $("#mainNav")?.classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(link => {
  link.addEventListener("click", () => {
    $("#mainNav")?.classList.remove("open");
  });
});


/* ==========================================
   10. NEWSLETTER
========================================== */

$("#newsletterForm")?.addEventListener("submit", event => {
  event.preventDefault();

  const email = $("#newsletterEmail")?.value.trim();
  if (!email) return;

  if ($("#newsletterMessage")) {
    $("#newsletterMessage").textContent =
      "Thank you! Newsletter sign-up is not connected yet.";
  }

  event.target.reset();
});


/* ==========================================
   11. SCROLL JEWELLERY JOURNEY

   HOME       = FLOWER   = CENTRE
   COLLECTION = EARRINGS = LEFT
   SHOP       = BANGLE   = RIGHT
   OUR STORY  = NECKLACE = LEFT

   Down scroll = forward journey
   Up scroll   = reverse journey
========================================== */

const journeyStages = [
  {
    section: "home",
    object: "object-flower",
    x: 70
  },
  {
    section: "categories",
    object: "object-earrings",
    x: 35
  },
  {
    section: "shop",
    object: "object-bangle",
    x: 85
  },
  {
    section: "our-story",
    object: "object-necklace",
    x: 35
  }
];

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function updateJourney() {
  const journey = document.querySelector(".journey-sticky");

  if (!journey) return;

  const isMobile = window.innerWidth <= 800;

  /*
    Find the actual starting positions of each section.
    Use scrollY as the reference so the flower starts
    in the circle at the top of the homepage.
  */

  const points = journeyStages.map(stage => {
    const section = document.getElementById(stage.section);

    if (!section) return null;

    let x = stage.x;

    if (isMobile) {
      const mobilePositions = [50, 25, 75, 25];
      const stageIndex = journeyStages.indexOf(stage);
      x = mobilePositions[stageIndex];
    }

    return {
      ...stage,
      x,
      y: window.scrollY + section.getBoundingClientRect().top
    };
  }).filter(Boolean);

  if (!points.length) return;

  const scrollPosition = window.scrollY;

  /*
    Identify the current section and next section.
  */

  let currentIndex = 0;

  for (let i = 0; i < points.length; i++) {
    if (scrollPosition >= points[i].y) {
      currentIndex = i;
    }
  }

  const currentPoint = points[currentIndex];
  const nextPoint = points[Math.min(currentIndex + 1, points.length - 1)];

  /*
    Calculate smooth horizontal movement between sections.
  */

  let progress = 0;

  if (nextPoint.y > currentPoint.y) {
    progress = clamp(
      (scrollPosition - currentPoint.y) /
      (nextPoint.y - currentPoint.y),
      0,
      1
    );
  }

  const horizontalPosition =
    currentPoint.x +
    (nextPoint.x - currentPoint.x) * progress;

  /*
    Keep the artwork aligned with the circle.
    The fixed container is positioned independently
    from the original hero illustration.
  */

  journey.style.setProperty(
    "left",
    `${horizontalPosition}%`,
    "important"
  );

  journey.style.setProperty("right", "auto", "important");
  journey.style.setProperty("top", "42vh", "important");
  journey.style.setProperty(
    "transform",
    "translateX(-50%)",
    "important"
  );

  /*
    Show the correct jewellery object.
    The CSS transition handles the transformation.
  */

  document.querySelectorAll(".journey-object").forEach(object => {
    object.classList.toggle(
      "active",
      object.classList.contains(currentPoint.object)
    );
  });
}


/* ==========================================
   12. SMOOTH SCROLL PERFORMANCE
========================================== */

let journeyFrame = null;

function requestJourneyUpdate() {
  if (journeyFrame !== null) return;

  journeyFrame = requestAnimationFrame(() => {
    updateJourney();
    journeyFrame = null;
  });
}

window.addEventListener(
  "scroll",
  requestJourneyUpdate,
  { passive: true }
);

window.addEventListener("resize", requestJourneyUpdate);


/* ==========================================
   13. INITIALISE WEBSITE
========================================== */

function initialiseCreateora() {
  if ($("#year")) {
    $("#year").textContent = new Date().getFullYear();
  }

  renderProducts();
  renderCart();
  updateJourney();
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initialiseCreateora
  );
} else {
  initialiseCreateora();
}
