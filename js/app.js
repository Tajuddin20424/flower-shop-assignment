// ================= FlowerShop =================
// Notun flower add korte: PRODUCTS array-te ekta object jog korun.
const PRODUCTS = [
  { id: "pink-tulips",     name: "Pink Tulip Bunch",     category: "Tulips",   price: 24, rating: 4.9, reviews: 128, image: "assets/images/pink-tulips.png",     bg: "#f8dde8", tag: "Bestseller" },
  { id: "gerbera-bouquet", name: "Gerbera Bouquet",      category: "Bouquets", price: 39, rating: 4.8, reviews: 96,  image: "assets/images/gerbera-bouquet.png", bg: "#d9eff0" },
  { id: "yellow-tulips",   name: "Yellow Tulips",        category: "Tulips",   price: 22, rating: 4.7, reviews: 74,  image: "assets/images/yellow-tulips.png",   bg: "#e4eedb" },
  { id: "red-tulip-vase",  name: "Red Tulip Vase",       category: "Bouquets", price: 45, oldPrice: 60, rating: 5.0, reviews: 152, image: "assets/images/red-tulip-vase.png", bg: "#fbe1e1", tag: "-25%" },
  { id: "red-roses",       name: "Classic Red Roses",    category: "Roses",    price: 29, rating: 4.9, reviews: 210, image: "assets/images/insta-4.jpg",         bg: "#f3e4e4", cover: true },
  { id: "garden-roses",    name: "Pink Garden Roses",    category: "Roses",    price: 34, rating: 4.8, reviews: 88,  image: "assets/images/insta-1.jpg",         bg: "#f6eaed", cover: true, tag: "New" },
];

const FREE_DELIVERY_FROM = 50;
const DELIVERY_FEE = 5;
const CART_KEY = "flowershop-cart";
const WISH_KEY = "flowershop-wishlist";

const $ = (s) => document.querySelector(s);
const money = (n) => `$${n.toFixed(2)}`;
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const save = (key, val) => {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
};

let cart = load(CART_KEY, {});          // { productId: qty }
let wishlist = new Set(load(WISH_KEY, []));
let activeFilter = "All";

// ---------- Products ----------
function stars(r) {
  const full = Math.round(r);
  return "★".repeat(full) + "☆".repeat(5 - full);
}

function renderFilters() {
  const cats = ["All", ...new Set(PRODUCTS.map((p) => p.category))];
  $("#filters").innerHTML = cats
    .map((c) => `<button class="filter${c === activeFilter ? " active" : ""}" data-filter="${c}">${c}</button>`)
    .join("");
}

function renderProducts() {
  const list = activeFilter === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeFilter);
  $("#products").innerHTML = list
    .map((p, i) => `
      <article class="product" style="animation-delay:${i * 70}ms">
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ""}
        <button class="wish${wishlist.has(p.id) ? " on" : ""}" data-wish="${p.id}" aria-label="Add to wishlist">${wishlist.has(p.id) ? "♥" : "♡"}</button>
        <div class="product-img${p.cover ? " is-cover" : ""}" style="--bg:${p.bg}">
          <img src="${p.image}" alt="${p.name}" loading="lazy">
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${p.category}</span>
            <span><span class="stars">${stars(p.rating)}</span> (${p.reviews})</span>
          </div>
          <h3>${p.name}</h3>
          <div class="product-foot">
            <span class="price">${money(p.price)}${p.oldPrice ? `<del>${money(p.oldPrice)}</del>` : ""}</span>
            <button class="add-btn" data-add="${p.id}">+ Add to cart</button>
          </div>
        </div>
      </article>`)
    .join("");
}

// ---------- Cart ----------
function cartCount() {
  return Object.values(cart).reduce((a, b) => a + b, 0);
}

function renderCart() {
  const ids = Object.keys(cart);
  const count = cartCount();
  $("#cartCount").textContent = count;

  if (!ids.length) {
    $("#cartItems").innerHTML = `
      <div class="cart-empty">
        <div>🌷</div>
        <p>Your cart is empty.<br>Add some fresh flowers!</p>
      </div>`;
  } else {
    $("#cartItems").innerHTML = ids
      .map((id) => {
        const p = findProduct(id);
        if (!p) return "";
        const qty = cart[id];
        return `
          <div class="cart-item">
            <div class="thumb" style="background:${p.bg}"><img src="${p.image}" alt=""></div>
            <div>
              <h4>${p.name}</h4>
              <span class="unit">${money(p.price)} each</span>
              <div class="qty">
                <button data-qty="${id}" data-step="-1" aria-label="Decrease">−</button>
                <span>${qty}</span>
                <button data-qty="${id}" data-step="1" aria-label="Increase">+</button>
              </div>
            </div>
            <div class="right">
              <span class="line">${money(p.price * qty)}</span>
              <button class="remove" data-remove="${id}">Remove</button>
            </div>
          </div>`;
      })
      .join("");
  }

  const subtotal = ids.reduce((sum, id) => sum + (findProduct(id)?.price || 0) * cart[id], 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  $("#cartSubtotal").textContent = money(subtotal);
  $("#cartDelivery").textContent = delivery ? money(delivery) : subtotal ? "Free" : "—";
  $("#cartTotal").textContent = money(subtotal + delivery);
  $("#checkoutBtn").disabled = !ids.length;
  $("#checkoutBtn").style.opacity = ids.length ? 1 : 0.5;
  save(CART_KEY, cart);
}

function addToCart(id) {
  const p = findProduct(id);
  if (!p) return;
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  const badge = $("#cartCount");
  badge.classList.remove("bump");
  void badge.offsetWidth;
  badge.classList.add("bump");
  toast(`🌸 ${p.name} added to cart`);
}

function changeQty(id, step) {
  cart[id] = (cart[id] || 0) + step;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function openCart() {
  $("#cart").classList.add("open");
  $("#overlay").classList.add("show");
}
function closeCart() {
  $("#cart").classList.remove("open");
  $("#overlay").classList.remove("show");
}

// ---------- Toast ----------
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
}

// ---------- Countdown (deal ends 3 days after first visit) ----------
function startCountdown() {
  let end = load("flowershop-deal-end", 0);
  if (!end || end < Date.now()) {
    end = Date.now() + 3 * 24 * 60 * 60 * 1000;
    save("flowershop-deal-end", end);
  }
  const els = {};
  document.querySelectorAll("#countdown [data-unit]").forEach((el) => (els[el.dataset.unit] = el));
  const pad = (n) => String(n).padStart(2, "0");
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    const s = Math.floor(left / 1000);
    els.d.textContent = pad(Math.floor(s / 86400));
    els.h.textContent = pad(Math.floor((s % 86400) / 3600));
    els.m.textContent = pad(Math.floor((s % 3600) / 60));
    els.s.textContent = pad(s % 60);
  };
  tick();
  setInterval(tick, 1000);
}

// ---------- Newsletter ----------
function setupNewsletter() {
  const form = $("#newsletterForm");
  const msg = $("#formMsg");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#email").value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
    form.classList.remove("error");
    if (!valid) {
      void form.offsetWidth;
      form.classList.add("error");
      msg.className = "form-msg err";
      msg.textContent = email ? "Please enter a valid email address." : "Email is required.";
      return;
    }
    msg.className = "form-msg ok";
    msg.innerHTML = `Thank you for subscribing! Your coupon code: <b>BLOOM30</b>`;
    form.reset();
  });
}

// ---------- Navbar ----------
function setupNav() {
  const nav = $("#nav");
  const links = [...document.querySelectorAll(".nav-links a")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

  $("#menuBtn").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
  links.forEach((a) => a.addEventListener("click", () => $("#navLinks").classList.remove("open")));

  const onScroll = () => {
    nav.classList.toggle("scrolled", window.scrollY > 10);
    let current = sections[0]?.id;
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= 120) current = s.id;
    });
    links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${current}`));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

// ---------- Reveal on scroll ----------
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) return items.forEach((el) => el.classList.add("visible"));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          io.unobserve(en.target);
        }
      }),
    { threshold: 0.12 }
  );
  items.forEach((el) => io.observe(el));
}

// ---------- Events (event delegation) ----------
document.addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;

  if (t.dataset.filter) {
    activeFilter = t.dataset.filter;
    renderFilters();
    renderProducts();
  } else if (t.dataset.add) {
    addToCart(t.dataset.add);
  } else if (t.dataset.wish) {
    const id = t.dataset.wish;
    wishlist.has(id) ? wishlist.delete(id) : wishlist.add(id);
    save(WISH_KEY, [...wishlist]);
    t.classList.toggle("on");
    t.textContent = wishlist.has(id) ? "♥" : "♡";
    toast(wishlist.has(id) ? "Added to wishlist" : "Removed from wishlist");
  } else if (t.dataset.qty) {
    changeQty(t.dataset.qty, Number(t.dataset.step));
  } else if (t.dataset.remove) {
    delete cart[t.dataset.remove];
    renderCart();
  } else if (t.id === "cartBtn") {
    openCart();
  } else if (t.id === "cartClose") {
    closeCart();
  } else if (t.id === "checkoutBtn" && cartCount()) {
    cart = {};
    renderCart();
    closeCart();
    toast("🎉 Order placed! Thank you for shopping with us.");
  }
});
$("#overlay").addEventListener("click", closeCart);
document.addEventListener("keydown", (e) => e.key === "Escape" && closeCart());

// ---------- Init ----------
$("#year").textContent = new Date().getFullYear();
renderFilters();
renderProducts();
renderCart();
startCountdown();
setupNewsletter();
setupNav();
setupReveal();
