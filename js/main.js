/* =========================================================================
   ROMANCE HOUSE - JS/MAIN.JS
   Header Dropdown, Katalog (Detail + Keranjang), Search Bar Instan,
   Modal Detail Produk (Porsi, Sponge & Krim), Artikel, Contact Web & Scroll Reveal
   ========================================================================= */

let activeDetailProduct = null;
let activeDetailGalleryIdx = 0;
let selectedMiniFlavors = [];
let contactPhotoDataUrl = "";
let contactPhotoName = "";
let latestContactTicket = null;

function createProductCardHTML(product) {
  const isSweet = product.collection === "sweet";
  const badgeClass = isSweet ? "badge-sweet" : "badge-savory";
  const badgeLabel = isSweet ? "Sweet Cake" : "Savory Cake";
  const fallbackImg = isSweet ? "images/whole cake.jpg" : "images/dimsum-cake.jpg";
  const safeName = product.name.replace(/'/g, "\\'");
  const hasGallery = Array.isArray(product.gallery) && product.gallery.length > 0;

  const imgBadge = hasGallery
    ? `<span class="gallery-count-pill">📷 ${product.gallery.length} Model</span>`
    : product.customizableBase
    ? `<span class="gallery-count-pill">🍰 Custom Rasa &amp; Krim</span>`
    : "";

  return `
    <article class="product-card motion-card">
      <div
        class="product-img-wrap has-gallery"
        onclick="openProductDetailModal('${product.id}')"
        title="Klik untuk melihat detail porsi &amp; pilihan kustomisasi"
      >
        <img
          src="${product.image}"
          alt="${escapeHTML(product.name)}"
          loading="lazy"
          onerror="this.onerror=null;this.src='${fallbackImg}';"
        />
        ${imgBadge}
      </div>
      <div class="product-body">
        <div class="product-meta">
          <span class="variant-badge ${badgeClass}">${badgeLabel}</span>
          <span class="product-size">${escapeHTML(product.size)}</span>
        </div>
        <h3 class="product-title">${escapeHTML(product.name)}</h3>
        ${product.portions ? `<div class="product-portion-pill">👥 ${escapeHTML(product.portions)}</div>` : ""}
        <div class="product-footer">
          <div class="product-price-line">
            <strong class="product-price">${formatRupiah(product.price)}</strong>
            <span class="product-po-tag">PO H-${ROMANCE_WA_CONFIG.minimalHariPO}</span>
          </div>
          <div class="product-card-actions">
            <button
              type="button"
              class="btn btn-secondary btn-sm"
              onclick="openProductDetailModal('${product.id}')"
            >
              Detail
            </button>
            <button
              type="button"
              class="btn btn-primary btn-sm"
              onclick="addToCart('${product.id}'); showAddedToast('${safeName}');"
            >
              + Keranjang
            </button>
          </div>
        </div>
      </div>
    </article>
  `;
}

function showAddedToast(messageText) {
  let toast = document.getElementById("rh-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "rh-toast";
    toast.className = "rh-toast";
    document.body.appendChild(toast);
  }
  const isCustomMsg =
    messageText.toLowerCase().includes("berhasil") ||
    messageText.toLowerCase().includes("tiket") ||
    messageText.toLowerCase().includes("disalin");
  toast.textContent = isCustomMsg ? `✓ ${messageText}` : `✓ Berhasil masuk keranjang: ${messageText}`;
  toast.classList.add("is-visible");
  clearTimeout(window.__rhToastTimer);
  window.__rhToastTimer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}

function renderProductsList(container, list) {
  if (!container) return;
  if (!list.length) {
    container.innerHTML = `
      <div class="info-card" style="grid-column: 1 / -1; text-align: center; padding: 34px 20px;">
        <h3 style="font-size: 1.2rem; margin-bottom: 6px;">Menu tidak ditemukan</h3>
        <p style="color: var(--text-muted); font-size: 0.9rem;">Coba kata kunci lain seperti <em>Whole Cake, Strawberry, Roll Cake, Mini Cake,</em> atau <em>Dimsum</em>.</p>
      </div>
    `;
    return;
  }
  container.innerHTML = list.map(createProductCardHTML).join("");
  observeRevealElements(container);
}

/* =========================================================================
   MODAL DETAIL PRODUK (PORSI, GALERI MODEL, SPONGE CAKE & KRIM)
   ========================================================================= */
function ensureDetailModalExists() {
  let modal = document.getElementById("rh-detail-modal");
  if (modal) return modal;

  modal = document.createElement("div");
  modal.id = "rh-detail-modal";
  modal.className = "pref-modal";
  modal.hidden = true;
  modal.innerHTML = `
    <div class="pref-modal-backdrop" data-detail-close></div>
    <div class="pref-modal-panel" role="dialog" aria-modal="true" aria-labelledby="detail-modal-title">
      <button type="button" class="pref-modal-close" data-detail-close aria-label="Tutup detail produk">×</button>
      <span class="eyebrow" id="detail-modal-eyebrow">Detail Produk</span>
      <h2 id="detail-modal-title" style="font-size: clamp(1.35rem, 3vw, 1.85rem); margin-bottom: 4px;">Nama Produk</h2>

      <div class="pref-stage">
        <div>
          <div class="pref-main-img-wrap">
            <img id="detail-main-image" src="" alt="Preview produk" />
          </div>
          <div id="detail-gallery-wrap" style="display: none; margin-top: 12px;">
            <div style="font-size: 0.78rem; font-weight: 700; color: var(--text-espresso); margin-bottom: 6px;">
              Pilih Referensi Model:
            </div>
            <div class="pref-thumbs-grid" id="detail-thumbs-grid"></div>
          </div>
        </div>

        <div class="detail-info-col">
          <div id="detail-price-line" class="detail-price-line"></div>
          <div id="detail-portions-box" class="detail-portions-box"></div>
          <p id="detail-description" style="font-size: 0.88rem; color: var(--text-muted); line-height: 1.6;"></p>

          <!-- Pilihan Sponge & Krim (Khusus Whole Cake, Flower/2 Tier Cake & Roll Cake) -->
          <div id="detail-custom-base-box" class="detail-custom-box" style="display: none;">
            <div class="detail-custom-title">Kustomisasi Rasa &amp; Krim (Bebas Pilih)</div>

            <div class="form-group" style="margin-bottom: 10px;">
              <label class="form-label" style="font-size: 0.8rem;">1. Pilih Sponge Cake:</label>
              <div id="detail-sponge-options" class="option-pills-row"></div>
            </div>

            <div class="form-group" style="margin-bottom: 8px;">
              <label class="form-label" style="font-size: 0.8rem;">2. Pilih Varian Krim:</label>
              <div id="detail-cream-options" class="option-pills-row"></div>
            </div>

            <div id="detail-cream-other-wrap" style="display: none; margin-top: 8px;">
              <input type="text" id="detail-cream-other-input" class="form-control" placeholder="Tulis varian krim lainnya (misal: Strawberry Cream / Tiramisu / Matcha)..." />
            </div>
          </div>

          <!-- Pilihan Rasa Mini Cake / Gift Set -->
          <div id="detail-minicake-box" class="detail-custom-box" style="display: none;">
            <div class="detail-custom-title">Pilih Varian Rasa Mini Cake (7cm)</div>
            <p style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 8px;">Klik rasa yang kamu inginkan untuk langsung dicatat ke keranjang:</p>
            <div id="detail-minicake-flavors" class="option-pills-row"></div>
          </div>

          <div style="display: grid; gap: 8px; margin-top: 8px;">
            <button type="button" id="detail-add-cart-btn" class="btn btn-primary">
              + Tambah ke Keranjang
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-detail-close>
              Lanjut Lihat Katalog
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelectorAll("[data-detail-close]").forEach((el) => {
    el.addEventListener("click", closeProductDetailModal);
  });

  document.addEventListener("keydown", (e) => {
    if (!modal.hidden && e.key === "Escape") {
      closeProductDetailModal();
    }
  });

  return modal;
}

function selectDetailGallerySlide(idx) {
  if (!activeDetailProduct || !Array.isArray(activeDetailProduct.gallery)) return;
  const item = activeDetailProduct.gallery[idx];
  if (!item) return;
  activeDetailGalleryIdx = idx;

  const mainImg = document.getElementById("detail-main-image");
  if (mainImg) {
    mainImg.src = item.src;
    mainImg.alt = item.label;
  }

  document.querySelectorAll("#detail-thumbs-grid .pref-thumb-btn").forEach((btn, i) => {
    btn.classList.toggle("is-selected", i === idx);
  });
}

function openProductDetailModal(productId, initialGalleryIdx = 0) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  activeDetailProduct = product;
  activeDetailGalleryIdx = initialGalleryIdx;
  selectedMiniFlavors = [];

  const modal = ensureDetailModalExists();
  const isSweet = product.collection === "sweet";
  const fallbackImg = isSweet ? "images/whole cake.jpg" : "images/dimsum-cake.jpg";

  document.getElementById("detail-modal-eyebrow").textContent = `${isSweet ? "Sweet Collection" : "Savory Collection"} • ${product.size}`;
  document.getElementById("detail-modal-title").textContent = product.name;
  document.getElementById("detail-price-line").innerHTML = `
    <strong style="font-size: 1.25rem; color: var(--accent-pink-dark);">${formatRupiah(product.price)}</strong>
    <span class="product-po-tag">Pre-Order Min. H-${ROMANCE_WA_CONFIG.minimalHariPO}</span>
  `;
  document.getElementById("detail-portions-box").innerHTML = `
    <strong>👥 Estimasi Porsi:</strong> ${escapeHTML(product.portions || product.size)}
  `;
  document.getElementById("detail-description").textContent = product.description;

  const mainImg = document.getElementById("detail-main-image");
  mainImg.onerror = () => {
    mainImg.onerror = null;
    mainImg.src = fallbackImg;
  };
  mainImg.src = product.image;
  mainImg.alt = product.name;

  // Galeri Preferensi (jika ada)
  const galleryWrap = document.getElementById("detail-gallery-wrap");
  const thumbsGrid = document.getElementById("detail-thumbs-grid");
  if (Array.isArray(product.gallery) && product.gallery.length > 0) {
    galleryWrap.style.display = "block";
    thumbsGrid.innerHTML = product.gallery
      .map(
        (g, idx) => `
        <button type="button" class="pref-thumb-btn ${idx === initialGalleryIdx ? "is-selected" : ""}" onclick="selectDetailGallerySlide(${idx})">
          <img src="${g.src}" alt="${escapeHTML(g.label)}" loading="lazy" />
          <span class="pref-thumb-caption">${escapeHTML(g.label.replace(/^[^—]+—\s*/, ""))}</span>
        </button>
      `
      )
      .join("");
    selectDetailGallerySlide(initialGalleryIdx);
  } else {
    galleryWrap.style.display = "none";
    thumbsGrid.innerHTML = "";
  }

  // Kustomisasi Sponge Cake & Krim (Whole Cake, Flower/2 Tier Cake, Roll Cake)
  const customBaseBox = document.getElementById("detail-custom-base-box");
  const creamOtherWrap = document.getElementById("detail-cream-other-wrap");
  const creamOtherInput = document.getElementById("detail-cream-other-input");
  if (product.customizableBase) {
    customBaseBox.style.display = "block";
    creamOtherWrap.style.display = "none";
    if (creamOtherInput) creamOtherInput.value = "";

    document.getElementById("detail-sponge-options").innerHTML = SPONGE_CAKE_OPTIONS.map(
      (opt, idx) => `
      <label class="option-pill-radio">
        <input type="radio" name="detail-sponge" value="${escapeHTML(opt)}" ${idx === 0 ? "checked" : ""} />
        <span>${escapeHTML(opt)}</span>
      </label>
    `
    ).join("");

    document.getElementById("detail-cream-options").innerHTML = CREAM_OPTIONS.map(
      (opt, idx) => `
      <label class="option-pill-radio">
        <input type="radio" name="detail-cream" value="${escapeHTML(opt)}" ${idx === 0 ? "checked" : ""} />
        <span>${escapeHTML(opt)}</span>
      </label>
    `
    ).join("");

    modal.querySelectorAll('input[name="detail-cream"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        creamOtherWrap.style.display = radio.value === "Lainnya" && radio.checked ? "block" : "none";
      });
    });
  } else {
    customBaseBox.style.display = "none";
  }

  // Pilihan Rasa Mini Cake / Gift Set
  const miniBox = document.getElementById("detail-minicake-box");
  if (product.isMiniCake || product.isGiftSet) {
    miniBox.style.display = "block";
    document.getElementById("detail-minicake-flavors").innerHTML = MINI_CAKE_FLAVORS.map(
      (flv) => `
      <label class="option-pill-check">
        <input type="checkbox" name="detail-mini-flavor" value="${escapeHTML(flv)}" />
        <span>${escapeHTML(flv)}</span>
      </label>
    `
    ).join("");
  } else {
    miniBox.style.display = "none";
  }

  // Tombol Tambah ke Keranjang dari Modal Detail
  const addBtn = document.getElementById("detail-add-cart-btn");
  addBtn.onclick = () => {
    const noteParts = [];
    if (Array.isArray(product.gallery) && product.gallery[activeDetailGalleryIdx]) {
      noteParts.push(`Model: ${product.gallery[activeDetailGalleryIdx].label}`);
    }
    if (product.customizableBase) {
      const chosenSponge = modal.querySelector('input[name="detail-sponge"]:checked')?.value || "Vanilla Sponge";
      const chosenCream = modal.querySelector('input[name="detail-cream"]:checked')?.value || "Vanilla Cream";
      const otherText = creamOtherInput?.value.trim() || "";
      if (chosenCream === "Lainnya" && !otherText) {
        alert("Kamu memilih Krim 'Lainnya'. Tuliskan rasa krim yang diinginkan terlebih dahulu ya.");
        creamOtherInput?.focus();
        return;
      }
      const creamFinal = chosenCream === "Lainnya" ? `Lainnya (${otherText})` : chosenCream;
      noteParts.push(`Sponge: ${chosenSponge}`, `Krim: ${creamFinal}`);
    }
    if (product.isMiniCake || product.isGiftSet) {
      const picked = Array.from(modal.querySelectorAll('input[name="detail-mini-flavor"]:checked')).map((el) => el.value);
      if (picked.length) noteParts.push(`Rasa: ${picked.join(", ")}`);
    }

    addToCart(product.id, noteParts.join(" | "));
    showAddedToast(product.name);
    closeProductDetailModal();
  };

  modal.hidden = false;
  document.body.classList.add("rh-modal-open");
}

function closeProductDetailModal() {
  const modal = document.getElementById("rh-detail-modal");
  if (!modal) return;
  modal.hidden = true;
  document.body.classList.remove("rh-modal-open");
}

/* =========================================================================
   NAVIGASI HEADER 5 MENU + DROPDOWN OUR COLLECTION + SCROLL PROGRESS
   ========================================================================= */
function initMobileAndDropdownNav() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-nav-links]");
  const dropdowns = document.querySelectorAll(".nav-dropdown");

  dropdowns.forEach((dd) => {
    const btn = dd.querySelector(".nav-dropbtn");
    if (!btn) return;
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !dd.classList.contains("open");
      dropdowns.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".nav-dropbtn")?.setAttribute("aria-expanded", "false");
      });
      dd.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });

  document.addEventListener("click", (event) => {
    dropdowns.forEach((dd) => {
      if (!dd.contains(event.target)) {
        dd.classList.remove("open");
        dd.querySelector(".nav-dropbtn")?.setAttribute("aria-expanded", "false");
      }
    });
  });

  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Buka menu navigasi");
    toggle.textContent = "☰";
  };

  toggle.addEventListener("click", () => {
    const isOpen = !nav.classList.contains("open");
    nav.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    toggle.textContent = isOpen ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("click", (event) => {
    if (!nav.contains(event.target) && !toggle.contains(event.target)) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
      dropdowns.forEach((dd) => dd.classList.remove("open"));
    }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) closeMenu();
  });
}

function initScrollEffects() {
  const header = document.querySelector(".site-header");
  let progressBar = document.getElementById("rh-scroll-progress");
  if (!progressBar) {
    progressBar = document.createElement("div");
    progressBar.id = "rh-scroll-progress";
    progressBar.className = "scroll-progress-bar";
    document.body.prepend(progressBar);
  }

  const updateOnScroll = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", scrollY > 12);
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100)) : 0;
    progressBar.style.width = `${pct}%`;
  };

  updateOnScroll();
  window.addEventListener("scroll", updateOnScroll, { passive: true });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (e) => {
      const targetId = anchor.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

function initPoAnnouncement() {
  const minDateFormatted = formatDateReadableIndo(formatDateISO(getMinOrderDateObj()));
  document.querySelectorAll("[data-po-days]").forEach((el) => {
    el.textContent = `H-${ROMANCE_WA_CONFIG.minimalHariPO}`;
  });
  document.querySelectorAll("[data-po-earliest]").forEach((el) => {
    el.textContent = minDateFormatted;
  });
}

/* =========================================================================
   SCROLL REVEAL OBSERVER (DIPERTAHANKAN: MUNCUL LEMBUT DARI BAWAH KE ATAS)
   ========================================================================= */
let revealObserver = null;

function observeRevealElements(root = document) {
  const targets = root.querySelectorAll(".motion-card:not(.revealed), .scroll-reveal:not(.revealed)");
  targets.forEach((el, idx) => {
    el.style.transitionDelay = `${Math.min((idx % 4) * 65, 195)}ms`;
    if (revealObserver) {
      revealObserver.observe(el);
    } else {
      el.classList.add("revealed");
    }
  });
}

function initAnimations() {
  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );
  }
  observeRevealElements(document);
}

/* =========================================================================
   HALAMAN ARTIKEL & MODAL BACA ARTIKEL PENUH
   ========================================================================= */
function openArticleModal(articleId) {
  if (typeof ARTICLES_DATA === "undefined") return;
  const article = ARTICLES_DATA.find((a) => a.id === articleId);
  if (!article) return;

  let modal = document.getElementById("rh-article-modal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "rh-article-modal";
    modal.className = "pref-modal";
    modal.hidden = true;
    modal.innerHTML = `
      <div class="pref-modal-backdrop" data-article-close></div>
      <article class="pref-modal-panel" style="max-width: 740px;" role="dialog" aria-modal="true" aria-labelledby="art-modal-title">
        <button type="button" class="pref-modal-close" data-article-close aria-label="Tutup artikel">×</button>
        <span class="eyebrow" id="art-modal-meta"></span>
        <h2 id="art-modal-title" style="font-size: clamp(1.45rem, 3vw, 2rem); margin-bottom: 14px; line-height: 1.25;"></h2>
        <div style="border-radius: 18px; overflow: hidden; aspect-ratio: 16 / 9; margin-bottom: 18px; background: var(--bg-blush);">
          <img id="art-modal-image" src="" alt="" style="width: 100%; height: 100%; object-fit: cover;" />
        </div>
        <div id="art-modal-body" style="display: grid; gap: 14px; font-size: 0.94rem; color: var(--text-espresso); line-height: 1.75;"></div>
        <div id="art-modal-tip" class="product-note" style="margin-top: 18px;"></div>
        <div style="margin-top: 20px; display: flex; flex-wrap: wrap; gap: 10px;">
          <a id="art-modal-cta" href="collection.html" class="btn btn-primary btn-sm">Lihat Koleksi</a>
          <button type="button" class="btn btn-secondary btn-sm" data-article-close>Tutup Artikel</button>
        </div>
      </article>
    `;
    document.body.appendChild(modal);
    modal.querySelectorAll("[data-article-close]").forEach((el) => {
      el.addEventListener("click", () => {
        modal.hidden = true;
        document.body.classList.remove("rh-modal-open");
      });
    });
    document.addEventListener("keydown", (e) => {
      if (!modal.hidden && e.key === "Escape") {
        modal.hidden = true;
        document.body.classList.remove("rh-modal-open");
      }
    });
  }

  document.getElementById("art-modal-meta").textContent = `${article.category} • ${article.readTime}`;
  document.getElementById("art-modal-title").textContent = article.title;
  const img = document.getElementById("art-modal-image");
  img.src = article.image;
  img.alt = article.title;
  document.getElementById("art-modal-body").innerHTML = article.paragraphs
    .map((p) => `<p>${escapeHTML(p)}</p>`)
    .join("");
  document.getElementById("art-modal-tip").innerHTML = `<strong>💡 Tips Romance House:</strong> ${escapeHTML(article.tip)}`;
  const cta = document.getElementById("art-modal-cta");
  cta.href = article.ctaLink || "collection.html";
  cta.textContent = article.ctaLabel || "Lihat Koleksi";

  modal.hidden = false;
  document.body.classList.add("rh-modal-open");
}

function initArticlesPage() {
  const grid = document.getElementById("articles-grid");
  if (!grid || typeof ARTICLES_DATA === "undefined") return;

  const renderArticles = (cat = "all") => {
    const items = cat === "all" ? ARTICLES_DATA : ARTICLES_DATA.filter((a) => a.category === cat);
    grid.innerHTML = items
      .map(
        (art) => `
        <article class="article-card motion-card">
          <div class="article-img-wrap" onclick="openArticleModal('${art.id}')">
            <img src="${art.image}" alt="${escapeHTML(art.title)}" loading="lazy" />
            <span class="article-cat-pill">${escapeHTML(art.category)}</span>
          </div>
          <div class="article-body">
            <div class="article-meta-line">${escapeHTML(art.readTime)} • ${escapeHTML(art.date)}</div>
            <h3 class="article-title">${escapeHTML(art.title)}</h3>
            <p class="article-excerpt">${escapeHTML(art.excerpt)}</p>
            <div style="margin-top: auto; padding-top: 10px;">
              <button type="button" class="btn btn-soft-pink btn-sm" onclick="openArticleModal('${art.id}')">
                Baca Selengkapnya →
              </button>
            </div>
          </div>
        </article>
      `
      )
      .join("");
    observeRevealElements(grid);
  };

  renderArticles("all");

  document.querySelectorAll("[data-article-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-article-filter]").forEach((b) => {
        b.classList.remove("btn-primary");
        b.classList.add("btn-secondary");
      });
      btn.classList.remove("btn-secondary");
      btn.classList.add("btn-primary");
      renderArticles(btn.dataset.articleFilter);
    });
  });
}

/* =========================================================================
   KATALOG + PENCARIAN INSTAN (SEARCH BAR) + CONTACT PAGE WEB CONSULT
   ========================================================================= */
function bindCatalogWithSearch({ gridId, baseFilterFn, enableCategoryButtons = false }) {
  const grid = document.getElementById(gridId);
  if (!grid) return;

  let activeCategory = "all";
  let searchQuery = "";

  const searchInput = document.getElementById("catalog-search-input");
  const clearBtn = document.getElementById("catalog-search-clear");
  const countLabel = document.getElementById("catalog-result-count");

  const applyFilter = () => {
    let list = typeof baseFilterFn === "function" ? PRODUCTS.filter(baseFilterFn) : [...PRODUCTS];

    if (enableCategoryButtons && activeCategory !== "all") {
      if (activeCategory === "sweet") list = list.filter((p) => p.collection === "sweet");
      else if (activeCategory === "savory") list = list.filter((p) => p.collection === "savory");
      else if (activeCategory === "gift-mini") list = list.filter((p) => p.isMiniCake || p.isGiftSet);
      else if (activeCategory === "addon") list = list.filter((p) => p.id.startsWith("sweet-addon-"));
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (p.size || "").toLowerCase().includes(q) ||
          (p.portions || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q)
      );
    }

    if (countLabel) {
      countLabel.textContent = `Menampilkan ${list.length} menu`;
    }
    if (clearBtn) {
      clearBtn.hidden = !searchQuery;
    }

    renderProductsList(grid, list);
  };

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      searchQuery = searchInput.value.trim();
      applyFilter();
    });
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchQuery = "";
      applyFilter();
      searchInput.focus();
    });
  }

  if (enableCategoryButtons) {
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => {
          b.classList.remove("btn-primary");
          b.classList.add("btn-secondary");
        });
        btn.classList.remove("btn-secondary");
        btn.classList.add("btn-primary");
        activeCategory = btn.dataset.filter || "all";
        applyFilter();
      });
    });
  }

  applyFilter();
}

function initContactPage() {
  const contactForm = document.getElementById("contact-web-consult-form");
  if (!contactForm) return;

  // Set min date H-3
  const minISO = formatDateISO(getMinOrderDateObj());
  const dateInput = document.getElementById("contact-event-date");
  if (dateInput) {
    dateInput.min = minISO;
    if (!dateInput.value || dateInput.value < minISO) dateInput.value = minISO;
  }

  // Render topping options
  const topBox = document.getElementById("contact-toppings-list");
  if (topBox && typeof CONSULT_TOPPING_OPTIONS !== "undefined") {
    topBox.innerHTML = CONSULT_TOPPING_OPTIONS.map(
      (opt, idx) => `
      <label class="option-pill-check">
        <input type="checkbox" name="contact-topping" value="${escapeHTML(opt)}" id="ct-top-${idx}" />
        <span>${escapeHTML(opt)}</span>
      </label>
    `
    ).join("");
  }

  // Toggle cream "Lainnya"
  const creamSel = document.getElementById("contact-cream");
  const creamOtherWrap = document.getElementById("contact-cream-other-wrap");
  if (creamSel && creamOtherWrap) {
    const sync = () => {
      creamOtherWrap.style.display = creamSel.value === "Lainnya" ? "block" : "none";
    };
    creamSel.addEventListener("change", sync);
    sync();
  }

  // Preview upload foto referensi
  const fileEl = document.getElementById("contact-design-file");
  const prevWrap = document.getElementById("contact-design-preview-wrap");
  const prevImg = document.getElementById("contact-design-preview");
  const prevName = document.getElementById("contact-design-filename");
  if (fileEl && prevWrap && prevImg) {
    fileEl.addEventListener("change", () => {
      const f = fileEl.files && fileEl.files[0];
      if (!f) {
        contactPhotoDataUrl = "";
        contactPhotoName = "";
        prevWrap.style.display = "none";
        return;
      }
      contactPhotoName = f.name;
      const reader = new FileReader();
      reader.onload = (ev) => {
        contactPhotoDataUrl = String(ev.target.result || "");
        prevImg.src = contactPhotoDataUrl;
        if (prevName) prevName.textContent = f.name;
        prevWrap.style.display = "block";
      };
      reader.readAsDataURL(f);
    });
  }

  const resultBox = document.getElementById("contact-consult-result");

  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contact-name").value.trim();
    const phone = document.getElementById("contact-phone").value.trim();
    const topic = document.getElementById("contact-topic").value;
    const eventDate = document.getElementById("contact-event-date").value;
    const sponge = document.getElementById("contact-sponge").value;
    const creamBase = document.getElementById("contact-cream").value;
    const creamOther = document.getElementById("contact-cream-other")?.value.trim() || "";
    const writingText = document.getElementById("contact-writing-text").value.trim();
    const writingPlacement = document.querySelector('input[name="contact-writing-placement"]:checked')?.value || "";
    const message = document.getElementById("contact-message").value.trim();
    const toppings = Array.from(document.querySelectorAll('input[name="contact-topping"]:checked')).map((el) => el.value);

    if (!name || !phone || !eventDate) {
      alert("Mohon lengkapi Nama, Nomor WhatsApp, dan Rencana Tanggal Acara.");
      return;
    }

    const currentMinISO = formatDateISO(getMinOrderDateObj());
    if (eventDate < currentMinISO) {
      alert(`Pre-Order minimal H-${ROMANCE_WA_CONFIG.minimalHariPO} (paling cepat ${formatDateReadableIndo(currentMinISO)}).`);
      return;
    }

    if (creamBase === "Lainnya" && !creamOther) {
      alert("Mohon tuliskan varian krim yang diinginkan pada kolom Krim Lainnya.");
      return;
    }

    if (!writingText || !writingPlacement) {
      alert("Tulisan Ucapan dan 3 Opsi Penempatan Tulisan wajib diisi.");
      return;
    }

    const creamFinal = creamBase === "Lainnya" ? `Lainnya (${creamOther})` : creamBase;
    const ticketNo = generateOrderCode("DES");
    const { tanggal, jam } = formatDateTimeIndo(new Date());

    latestContactTicket = {
      ticketNo,
      tanggal,
      jam,
      name,
      phone,
      topic,
      eventDate,
      sponge,
      cream: creamFinal,
      toppings,
      writingText,
      writingPlacement,
      message,
      photoName: contactPhotoName
    };

    const waText = `Halo *${ROMANCE_WA_CONFIG.storeName}* 🌸
Aku mengirim Form Konsultasi Desain di Website (*${ticketNo}*):

👤 *Nama:* ${name} (${phone})
📌 *Topik:* ${topic}
🎉 *Rencana Tanggal:* ${formatDateReadableIndo(eventDate)}
🍰 *Sponge & Krim:* ${sponge} • ${creamFinal}
✨ *Tambahan Topping/Lilin:* ${toppings.length ? toppings.join(", ") : "-"}
✍️ *Tulisan Ucapan:* "${writingText}" (${writingPlacement})
📝 *Cerita / Referensi Desain:* ${message || "-"}${contactPhotoName ? `\n📷 *Foto Referensi:* ${contactPhotoName}` : ""}`;

    const waUrl = getWhatsAppUrl(waText);

    const plainText = [
      "==========================================",
      "  FORM KONSULTASI DESAIN — ROMANCE HOUSE",
      "==========================================",
      `No. Tiket    : ${ticketNo}`,
      `Waktu        : ${tanggal}, ${jam}`,
      `Nama / WA    : ${name} (${phone})`,
      `Topik        : ${topic}`,
      `Rencana Tgl  : ${formatDateReadableIndo(eventDate)}`,
      `Sponge Cake  : ${sponge}`,
      `Pilihan Krim : ${creamFinal}`,
      `Topping/Add  : ${toppings.length ? toppings.join(", ") : "-"}`,
      `Ucapan       : "${writingText}"`,
      `Penempatan   : ${writingPlacement}`,
      `Foto Ref.    : ${contactPhotoName || "Tidak diunggah"}`,
      `Cerita/Detail: ${message || "-"}`,
      "=========================================="
    ].join("\n");

    window.__latestContactPlain = plainText;

    resultBox.style.display = "block";
    resultBox.innerHTML = `
      <div id="printable-invoice" class="invoice-card" style="margin-top: 20px;">
        <div class="invoice-header">
          <div>
            <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.2rem; font-weight: 700;">Ringkasan Konsultasi Desain Web</div>
            <div style="font-size: 0.78rem; color: #1c7c48; font-weight: 600;">✓ Form konsultasi kamu berhasil terekam di web</div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 0.72rem; font-weight: 700; color: var(--accent-pink-dark);">NO. TIKET</div>
            <div style="font-size: 0.88rem; font-weight: 700;">${ticketNo}</div>
          </div>
        </div>
        <div style="display: grid; gap: 6px; font-size: 0.86rem;">
          <div><strong>Pemesan:</strong> ${escapeHTML(name)} (${escapeHTML(phone)})</div>
          <div><strong>Topik Konsultasi:</strong> ${escapeHTML(topic)}</div>
          <div><strong>Rencana Tanggal:</strong> ${formatDateReadableIndo(eventDate)}</div>
          <div><strong>Sponge Cake &amp; Krim:</strong> ${escapeHTML(sponge)} • ${escapeHTML(creamFinal)}</div>
          <div><strong>Tambahan Topping/Lilin:</strong> ${toppings.length ? escapeHTML(toppings.join(", ")) : "Tidak ada"}</div>
          <div><strong>Tulisan Ucapan:</strong> “${escapeHTML(writingText)}” — <em>${escapeHTML(writingPlacement)}</em></div>
          <div><strong>Cerita / Referensi Desain:</strong> ${escapeHTML(message || "-")}</div>
        </div>
        ${
          contactPhotoDataUrl
            ? `<div style="margin-top: 12px;"><div style="font-size:0.8rem;font-weight:700;margin-bottom:6px;">Pratinjau Foto Referensi (${escapeHTML(contactPhotoName)}):</div><img src="${contactPhotoDataUrl}" alt="Referensi desain" style="max-height: 220px; border-radius: 14px; border: 1px solid var(--border-soft);" /></div>`
            : ""
        }
        <div class="no-print" style="margin-top: 16px; display: flex; flex-wrap: wrap; gap: 8px;">
          <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">Cetak / Simpan PDF</button>
          <button type="button" class="btn btn-secondary btn-sm" onclick="downloadTextFile('Konsultasi-${ticketNo}.txt', window.__latestContactPlain)">Unduh Ringkasan (.TXT)</button>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">💬 Teruskan ke WhatsApp Admin (Opsional)</a>
        </div>
      </div>
    `;
    resultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    showAddedToast(`Konsultasi desain ${ticketNo} berhasil disimpan!`);
  });
}

function initPageGridsAndForms() {
  // 1. Home Featured Grid
  const homeFeatured = document.getElementById("home-featured-grid");
  if (homeFeatured) {
    const featuredIds = [
      "sweet-signature-strawberry",
      "sweet-whole-medium",
      "sweet-two-tier-tirb",
      "sweet-roll-cake",
      "sweet-gift-set-9",
      "savory-dimsum-love"
    ];
    renderProductsList(homeFeatured, PRODUCTS.filter((p) => featuredIds.includes(p.id)));
  }

  // 2. Sweet Cakes Page + Search
  bindCatalogWithSearch({
    gridId: "sweet-cakes-grid",
    baseFilterFn: (p) => p.collection === "sweet"
  });

  // 3. Savory Cakes Page + Search
  bindCatalogWithSearch({
    gridId: "savory-cakes-grid",
    baseFilterFn: (p) => p.collection === "savory"
  });

  // 4. All Collection Page + Search + Category Filter Buttons
  bindCatalogWithSearch({
    gridId: "all-collection-grid",
    baseFilterFn: null,
    enableCategoryButtons: true
  });

  // 5. Article Page
  initArticlesPage();

  // 6. Contact Page
  initContactPage();
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartBadges();
  initPoAnnouncement();
  initMobileAndDropdownNav();
  initScrollEffects();
  initPageGridsAndForms();
  initCartCheckoutPage();
  initAnimations();
});
