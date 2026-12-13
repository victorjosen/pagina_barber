// 1. CONFIGURACIÓN PRINCIPAL (pon aquí tu enlace de wa.link)
const WA_LINK_URL = "https://wa.link/tu_codigo_aqui";
const STORAGE_KEY = "barbaraConceptCatalog_v3";

const starterProducts = [
  { id: 1, name: "Adidas Samba", category: "Calzado", price: 85, stock: 8, image: "https://images.unsplash.com/photo-1556906781-9a412961c28a?w=900&q=85", offer: false },
  { id: 2, name: "Bolso Burgundy", category: "Accesorios", price: 75, stock: 5, image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85", offer: true },
  { id: 3, name: "Suéter tejido", category: "Ropa", price: 45, stock: 12, image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=900&q=85", offer: false },
  { id: 4, name: "Jeans Wide Leg", category: "Ropa", price: 60, stock: 6, image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=900&q=85", offer: false },
  { id: 5, name: "Adidas Mary Jane", category: "Calzado", price: 50, stock: 4, image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900&q=85", offer: true },
  { id: 6, name: "Lentes clásicos", category: "Accesorios", price: 28, stock: 10, image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=900&q=85", offer: false }
];

// 2. ESTADO Y ALMACENAMIENTO
let products = loadProducts();
let selectedCategory = "Todo";
let logoClicks = 0;

const $ = id => document.getElementById(id);

function loadProducts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(starterProducts);
  } catch {
    return structuredClone(starterProducts);
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// 3. CATÁLOGO Y REDIRECCIÓN A WA.LINK
function renderCatalog() {
  const term = $("searchInput").value.trim().toLowerCase();

  const filtered = products.filter(p => {
    const matchName = p.name.toLowerCase().includes(term);
    const matchCategory =
      selectedCategory === "Todo" ||
      (selectedCategory === "Ofertas" ? p.offer : p.category === selectedCategory);
    return matchName && matchCategory;
  });

  $("productGrid").innerHTML = filtered.map(p => `
    <article class="product-card">
      <div class="product-image">
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">
      </div>
      <div class="product-info">
        <span class="product-category">${escapeHTML(p.category)}${p.offer ? " · Oferta" : ""}</span>
        <h3>${escapeHTML(p.name)}</h3>
        <div class="product-bottom">
          <span class="price">$${Number(p.price).toFixed(2)}</span>
          <button class="ws-button" data-whatsapp="${p.id}" ${p.stock < 1 ? "disabled" : ""}>
            ${p.stock < 1 ? "Agotado" : "Pedir ↗"}
          </button>
        </div>
      </div>
    </article>
  `).join("");

  $("emptyState").hidden = filtered.length > 0;
}

function contactWhatsApp(product) {
  const text = `Hola, Bárbara concept. Me interesa: ${product.name} ($${Number(product.price).toFixed(2)}). ¿Está disponible?`;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  const separator = WA_LINK_URL.includes("?") ? "&" : "?";
  const url = `${WA_LINK_URL}${separator}text=${encodeURIComponent(text)}`;
  window.open(url, "_blank", "noopener");
}

// 4. EVENTOS DEL CATÁLOGO
document.querySelectorAll(".category").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelector(".category.active")?.classList.remove("active");
    btn.classList.add("active");
    selectedCategory = btn.dataset.category;
    renderCatalog();
  });
});

$("searchInput").addEventListener("input", renderCatalog);

$("productGrid").addEventListener("click", e => {
  const btn = e.target.closest("[data-whatsapp]");
  if (!btn) return;
  const product = products.find(p => p.id === Number(btn.dataset.whatsapp));
  if (product) contactWhatsApp(product);
});

$("menuButton").addEventListener("click", () => {
  showToast("Usa las categorías para explorar la tienda.");
});

// 5. ACCESO OCULTO AL ADMINISTRADOR (5 toques al logo, Alt+A o ?admin=1)
function enableAdmin() {
  if (!$("adminOpen").hidden) return;
  $("adminOpen").hidden = false;
  showToast("Panel de administrador activado.");
}

$("brandLogo").addEventListener("click", () => {
  logoClicks++;
  if (logoClicks >= 5) {
    logoClicks = 0;
    enableAdmin();
  }
});

document.addEventListener("keydown", e => {
  if (e.altKey && e.key.toLowerCase() === "a") {
    e.preventDefault();
    enableAdmin();
  }
});

if (new URLSearchParams(window.location.search).get("admin") === "1") {
  enableAdmin();
}

// 6. PANEL ADMINISTRATIVO (AGREGAR, EDITAR, ELIMINAR)
const overlay = $("adminOverlay");

$("adminOpen").addEventListener("click", () => {
  overlay.hidden = false;
  renderAdmin();
});

$("adminClose").addEventListener("click", closeAdmin);
overlay.addEventListener("click", e => {
  if (e.target === overlay) closeAdmin();
});

function closeAdmin() {
  overlay.hidden = true;
  resetForm();
}

function renderAdmin() {
  $("totalProducts").textContent = products.length;
  $("totalStock").textContent = products.reduce((sum, p) => sum + Number(p.stock || 0), 0);

  $("inventoryList").innerHTML = products.map(p => `
    <div class="inventory-row">
      <img src="${escapeHTML(p.image)}" alt="">
      <div>
        <strong>${escapeHTML(p.name)}</strong>
        <small>${escapeHTML(p.category)} · $${Number(p.price).toFixed(2)} · Stock: ${p.stock}</small>
      </div>
      <div class="row-actions">
        <button data-edit="${p.id}">Editar</button>
        <button data-delete="${p.id}">Eliminar</button>
      </div>
    </div>
  `).join("");
}

$("inventoryList").addEventListener("click", e => {
  const editBtn = e.target.closest("[data-edit]");
  const delBtn = e.target.closest("[data-delete]");

  if (editBtn) {
    const p = products.find(x => x.id === Number(editBtn.dataset.edit));
    if (!p) return;
    $("productId").value = p.id;
    $("productName").value = p.name;
    $("productCategory").value = p.category;
    $("productPrice").value = p.price;
    $("productStock").value = p.stock;
    $("productImage").value = p.image;
    $("productOffer").checked = !!p.offer;
    $("formTitle").textContent = "Editar producto";
    $("saveProduct").textContent = "Guardar cambios";
    $("cancelEdit").hidden = false;
    $("productName").focus();
  }

  if (delBtn) {
    const id = Number(delBtn.dataset.delete);
    const p = products.find(x => x.id === id);
    if (p && confirm(`¿Eliminar "${p.name}" del catálogo?`)) {
      products = products.filter(x => x.id !== id);
      saveProducts();
      renderAdmin();
      renderCatalog();
      showToast("Producto eliminado.");
    }
  }
});

$("productForm").addEventListener("submit", e => {
  e.preventDefault();
  const id = $("productId").value ? Number($("productId").value) : Date.now();
  const item = {
    id,
    name: $("productName").value.trim(),
    category: $("productCategory").value,
    price: Number($("productPrice").value),
    stock: Number($("productStock").value),
    image: $("productImage").value.trim(),
    offer: $("productOffer").checked
  };

  if (!item.name || !item.image || item.price < 0 || item.stock < 0) return;

  const index = products.findIndex(p => p.id === id);
  if (index >= 0) products[index] = item;
  else products.unshift(item);

  saveProducts();
  resetForm();
  renderAdmin();
  renderCatalog();
  showToast("Catálogo actualizado.");
});

$("cancelEdit").addEventListener("click", resetForm);

function resetForm() {
  $("productForm").reset();
  $("productId").value = "";
  $("formTitle").textContent = "Agregar producto";
  $("saveProduct").textContent = "Guardar producto";
  $("cancelEdit").hidden = true;
}

let toastTimer;
function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
}
const SLIDES_KEY = "barbaraConceptSlides_v1";
const defaultSlides = [
  {
    id: 1,
    image: "img/photo_4970008989999500667_w (1).jpg",
    label: "BARBARA CONCEPT",
    badge: "NEW COLLECTION"
  },
  {
    id: 2,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85",
    label: "PROMOCIÓN ESPECIAL",
    badge: "BLACK FRIDAY"
  }
];

let slides = loadSlides();
let currentSlide = 0;
let slideTimer;

function loadSlides() {
  try {
    const saved = localStorage.getItem(SLIDES_KEY);
    return saved ? JSON.parse(saved) : structuredClone(defaultSlides);
  } catch {
    return structuredClone(defaultSlides);
  }
}

function saveSlides() {
  localStorage.setItem(SLIDES_KEY, JSON.stringify(slides));
}

function renderHeroCarousel() {
  const slidesEl = $("heroSlides");
  const dotsEl = $("heroDots");
  if (!slidesEl || !dotsEl || !slides.length) return;

  if (currentSlide >= slides.length) currentSlide = 0;

  slidesEl.innerHTML = slides.map((s, idx) => `
    <div class="hero-slide ${idx === currentSlide ? "active" : ""}">
      <img src="${escapeHTML(s.image)}" alt="${escapeHTML(s.badge || "Novedad")}">
      <div class="hero-caption">
        <span>${escapeHTML(s.label || "BARBARA CONCEPT")}</span>
        <b>${escapeHTML(s.badge || "NOVEDAD")}</b>
      </div>
    </div>
  `).join("");

  dotsEl.innerHTML = slides.map((_, idx) => `
    <button class="hero-dot ${idx === currentSlide ? "active" : ""}" type="button" data-dot="${idx}" aria-label="Slide ${idx + 1}"></button>
  `).join("");
}

function renderSlideAdmin() {
  const list = $("slideList");
  if (!list) return;
  list.innerHTML = slides.map(s => `
    <div class="inventory-row">
      <img src="${escapeHTML(s.image)}" alt="">
      <div>
        <strong>${escapeHTML(s.badge || "Sin etiqueta")}</strong>
        <small>${escapeHTML(s.label || "")} · ${escapeHTML(s.image)}</small>
      </div>
      <div class="row-actions">
        <button type="button" data-del-slide="${s.id}">Quitar</button>
      </div>
    </div>
  `).join("");
}

function goToSlide(idx) {
  if (!slides.length) return;
  currentSlide = (idx + slides.length) % slides.length;
  renderHeroCarousel();
  restartSlideTimer();
}

function restartSlideTimer() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => goToSlide(currentSlide + 1), 4500);
}

$("prevSlide")?.addEventListener("click", () => goToSlide(currentSlide - 1));
$("nextSlide")?.addEventListener("click", () => goToSlide(currentSlide + 1));

$("heroDots")?.addEventListener("click", e => {
  const dot = e.target.closest("[data-dot]");
  if (dot) goToSlide(Number(dot.dataset.dot));
});

$("slideForm")?.addEventListener("submit", e => {
  e.preventDefault();
  const image = $("slideImage").value.trim();
  const badge = $("slideBadge").value.trim() || "NOVEDAD";
  const label = $("slideLabel").value.trim() || "BARBARA CONCEPT";
  if (!image) return;

  slides.push({ id: Date.now(), image, badge, label });
  saveSlides();
  $("slideForm").reset();
  renderHeroCarousel();
  renderSlideAdmin();
  showToast("Imagen añadida al carrusel.");
});

$("slideList")?.addEventListener("click", e => {
  const del = e.target.closest("[data-del-slide]");
  if (!del) return;
  if (slides.length <= 1) return showToast("Deja al menos una imagen en el carrusel.");
  const id = Number(del.dataset.delSlide);
  slides = slides.filter(s => s.id !== id);
  saveSlides();
  renderHeroCarousel();
  renderSlideAdmin();
  showToast("Imagen quitada del carrusel.");
});

// Llama a renderSlideAdmin() también dentro de tu función renderAdmin()
renderHeroCarousel();
restartSlideTimer();
$("year").textContent = new Date().getFullYear();
renderCatalog();