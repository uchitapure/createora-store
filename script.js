
const products = [
  {id:1,name:'Blush Bloom Earrings',category:'Floral Jewellery',price:599,tag:'Bestseller',image:'https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=700&q=85',desc:'A soft floral accent for celebrations.'},
  {id:2,name:'Golden Hour Hoops',category:'Earrings',price:449,tag:'Everyday favourite',image:'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=700&q=85',desc:'Easy elegance, from day to evening.'},
  {id:3,name:'Pearl Garden Hair Pin',category:'Hair Accessories',price:349,tag:'New',image:'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=700&q=85',desc:'A delicate finishing touch.'},
  {id:4,name:'Petal Party Set',category:'Floral Jewellery',price:899,tag:'Occasion edit',image:'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=700&q=85',desc:'A joyful set made for special moments.'},
  {id:5,name:'Rose Muse Studs',category:'Earrings',price:399,tag:'Customer pick',image:'https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=700&q=85',desc:'Small details with a lovely shine.'},
  {id:6,name:'Pearl Twist Hair Band',category:'Hair Accessories',price:499,tag:'Gift idea',image:'https://images.unsplash.com/photo-1523263685509-57c1d050d19b?auto=format&fit=crop&w=700&q=85',desc:'An effortless accent for your look.'},
  {id:7,name:'Daisy Dream Set',category:'Floral Jewellery',price:749,tag:'Limited edit',image:'https://images.unsplash.com/photo-1599459183200-59c7687a0276?auto=format&fit=crop&w=700&q=85',desc:'Playful floral details for happy days.'},
  {id:8,name:'Classic Gold Drops',category:'Earrings',price:549,tag:'Versatile',image:'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=700&q=85',desc:'A graceful pair you will reach for often.'}
];

const CART_STORAGE_KEY = 'createora-cart-v1';
let cart = [];

try {
  const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
  cart = Array.isArray(savedCart)
    ? savedCart.filter(item =>
        products.some(product => product.id === item.id) &&
        Number.isInteger(item.qty) && item.qty > 0
      ).map(item => ({
        ...products.find(product => product.id === item.id),
        qty: item.qty
      }))
    : [];
} catch {
  cart = [];
}

let activeFilter = 'All';

function saveCart() {
  try {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify(cart.map(({id, qty}) => ({id, qty})))
    );
  } catch {}
}

const money = n => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0
}).format(n);

const grid = document.getElementById('productGrid');

function renderProducts() {
  const term = document.getElementById('searchInput').value.trim().toLowerCase();

  const visible = products.filter(p =>
    (activeFilter === 'All' || p.category === activeFilter) &&
    (!term || `${p.name} ${p.category} ${p.desc}`.toLowerCase().includes(term))
  );

  grid.innerHTML = visible.length
    ? visible.map(p => `
      <article class="product-card">
        <div class="product-image">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
          <span class="product-tag">${p.tag}</span>
          <button class="quick-add" data-add="${p.id}">ADD TO BAG +</button>
        </div>
        <div class="product-info">
          <h3>${p.name}</h3>
          <p>${p.category}</p>
          <span class="price">${money(p.price)}</span>
        </div>
      </article>
    `).join('')
    : '<p>No pieces found. Try another search.';
}

function renderCart() {
  saveCart();

  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  document.getElementById('cartCount').textContent = count;
  document.getElementById('drawerCount').textContent = `(${count})`;
  document.getElementById('cartSubtotal').textContent = money(total);

  document.getElementById('cartItems').innerHTML = cart.length
    ? cart.map(i => `
      <div class="cart-row">
        <img src="${i.image}" alt="${i.name}">
        <div>
          <h3>${i.name}</h3>
          <p>${money(i.price)}</p>
          <div class="qty">
            <button data-qty="${i.id}" data-change="-1">−</button>
            <span>${i.qty}</span>
            <button data-qty="${i.id}" data-change="1">+</button>
          </div>
        </div>
        <button class="remove-item" data-remove="${i.id}" aria-label="Remove ${i.name}">×</button>
      </div>
    `).join('')
    : '<div class="empty-cart">Your bag is waiting for something lovely.</div>';
}

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 2200);
}

function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('drawerBackdrop').classList.add('open');
  document.getElementById('cartDrawer').setAttribute('aria-hidden', 'false');
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('drawerBackdrop').classList.remove('open');
  document.getElementById('cartDrawer').setAttribute('aria-hidden', 'true');
}

grid.addEventListener('click', e => {
  const b = e.target.closest('[data-add]');
  if (!b) return;

  const p = products.find(x => x.id === Number(b.dataset.add));
  const existing = cart.find(x => x.id === p.id);

  existing ? existing.qty++ : cart.push({...p, qty: 1});

  renderCart();
  toast(`${p.name} added to your bag`);
});

document.getElementById('cartItems').addEventListener('click', e => {
  const q = e.target.closest('[data-qty]');
  const r = e.target.closest('[data-remove]');

  if (q) {
    const item = cart.find(x => x.id === Number(q.dataset.qty));
    item.qty += Number(q.dataset.change);
    if (item.qty <= 0) cart = cart.filter(x => x.id !== item.id);
  }

  if (r) cart = cart.filter(x => x.id !== Number(r.dataset.remove));

  renderCart();
});

document.getElementById('cartToggle').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
document.getElementById('drawerBackdrop').addEventListener('click', closeCart);

document.querySelectorAll('.filter').forEach(b => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(x => x.classList.remove('active'));
    b.classList.add('active');
    activeFilter = b.dataset.filter;
    renderProducts();
  });
});

document.querySelectorAll('.category-card').forEach(a => {
  a.addEventListener('click', () => {
    activeFilter = a.dataset.category;
    document.querySelectorAll('.filter').forEach(x =>
      x.classList.toggle('active', x.dataset.filter === activeFilter)
    );
    renderProducts();
  });
});

document.getElementById('searchToggle').addEventListener('click', () => {
  document.getElementById('searchPanel').classList.toggle('open');
  document.getElementById('searchInput').focus();
});

document.getElementById('closeSearch').addEventListener('click', () =>
  document.getElementById('searchPanel').classList.remove('open')
);

document.getElementById('searchInput').addEventListener('input', renderProducts);

document.getElementById('menuToggle').addEventListener('click', () =>
  document.getElementById('mainNav').classList.toggle('open')
);

document.getElementById('checkoutButton').addEventListener('click', () => {
  if (!cart.length) {
    toast('Your bag is empty');
    return;
  }

  const lines = cart.map(i =>
    `${i.name} x ${i.qty} — ${money(i.price * i.qty)}`
  ).join('\n');

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const msg = encodeURIComponent(
    `Hello Createora! I would like to place an order:\n${lines}\nTotal: ${money(total)}\nPlease share the next steps.`
  );

  const phone = (window.CREATEORA_CONFIG?.whatsappNumber || '').replace(/\D/g, '');
  const url = phone
    ? `https://wa.me/${phone}?text=${msg}`
    : `https://wa.me/?text=${msg}`;

  window.open(url, '_blank', 'noopener');
});

document.getElementById('newsletterForm').addEventListener('submit', e => {
  e.preventDefault();
  document.getElementById('newsletterMessage').textContent =
    'Thank you! Newsletter signup will be connected when the store backend is set up.';
  e.target.reset();
});

document.getElementById('year').textContent = new Date().getFullYear();

renderProducts();
renderCart();

/* CREATEORA SCROLL-CONTROLLED NECKLACE */

(() => {
  const section = document.getElementById('creationStory');
  const stage = document.getElementById('creationStage');
  const label = document.getElementById('creationLabel');
  const percent = document.getElementById('creationPercent');

  if (!section || !stage) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const clamp = (value, min = 0, max = 1) =>
    Math.max(min, Math.min(max, value));

  const lerp = (start, end, progress) =>
    start + (end - start) * progress;

  const flowers = [
    { selector: '.flower-left', from: [-80, 275], to: [190, 275], delay: 0.25 },
    { selector: '.flower-centre', from: [300, 430], to: [300, 350], delay: 0.40 },
    { selector: '.flower-right', from: [680, 275], to: [410, 275], delay: 0.55 }
  ];

  const flowerElements = flowers.map(item => ({
    ...item,
    element: stage.querySelector(item.selector)
  }));

  const chain = stage.querySelector('.chain-draw');

  if (chain) {
    chain.setAttribute('pathLength', '1');
    chain.style.strokeDasharray = '1';
  }

  function updateCreation() {
    const rect = section.getBoundingClientRect();

    // Progress starts as the section enters the viewport
    // and finishes as the section leaves the viewport.
    const progress = clamp(
      (window.innerHeight - rect.top) / (rect.height + window.innerHeight)
    );

    stage.style.setProperty('--progress', progress.toFixed(3));

    if (chain) {
      chain.style.strokeDashoffset = String(1 - progress);
    }

    // Reveal pearls progressively.
    const pearls = stage.querySelector('.assembly-pearls');
    if (pearls) {
      pearls.style.opacity = String(clamp(progress * 1.8));
    }

    // Move each flower towards its final necklace position.
    flowerElements.forEach(flower => {
      if (!flower.element) return;

      const localProgress = clamp(
        (progress - flower.delay) / (0.90 - flower.delay)
      );

      const eased = localProgress * localProgress * (3 - 2 * localProgress);

      const x = lerp(flower.from[0], flower.to[0], eased);
      const y = lerp(flower.from[1], flower.to[1], eased);

      flower.element.style.transform = `translate(${x}px, ${y}px)`;
      flower.element.style.opacity = String(clamp(localProgress * 2));
    });

    const value = Math.round(progress * 100);
    percent.textContent = `${value}%`;

    if (progress < 0.25) {
      label.textContent = 'Gathering the little details';
    } else if (progress < 0.50) {
      label.textContent = 'Connecting every little piece';
    } else if (progress < 0.80) {
      label.textContent = 'Bringing the flowers together';
    } else if (progress < 0.95) {
      label.textContent = 'Almost ready...';
    } else {
      label.textContent = 'Your creation is complete';
    }

    stage.classList.toggle('complete', progress >= 0.95);
  }

  if (reducedMotion) {
    stage.style.setProperty('--progress', '1');
    stage.classList.add('complete');

    flowerElements.forEach(flower => {
      if (!flower.element) return;
      flower.element.style.transform =
        `translate(${flower.to[0]}px, ${flower.to[1]}px)`;
      flower.element.style.opacity = '1';
    });

    if (chain) chain.style.strokeDashoffset = '0';

    const pearls = stage.querySelector('.assembly-pearls');
    if (pearls) pearls.style.opacity = '1';

    label.textContent = 'A beautiful creation';
    percent.textContent = '100%';
    return;
  }

  let ticking = false;

  function requestUpdate() {
    if (ticking) return;

    ticking = true;

    window.requestAnimationFrame(() => {
      updateCreation();
      ticking = false;
    });
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);

  updateCreation();
})();
