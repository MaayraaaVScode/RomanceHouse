/* =========================================================================
   ROMANCE HOUSE - JS/CART-CHECKOUT.JS
   Keranjang Checklist, Wajib 3 Opsi Penempatan Tulisan, 2 Jalur Pemesanan:
   (1) Langsung Bayar / Order Cepat & (2) Konsultasi (WhatsApp / Form Web)
   ========================================================================= */

const STORAGE_CART_KEY = "romance_house_cart_v2";
const STORAGE_ORDERS_KEY = "romance_house_orders_v2";
let latestOrderData = null;
let latestConsultData = null;
let uploadedCartPhotoDataUrl = "";
let uploadedCartPhotoName = "";

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(Number(amount || 0));
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function countWords(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

/* ================= ATURAN PRE-ORDER MINIMAL H-3 ================= */
function getMinOrderDateObj() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const minDate = new Date(today);
  const offsetDays = Number(ROMANCE_WA_CONFIG.minimalHariPO || 3);
  minDate.setDate(today.getDate() + offsetDays);
  return minDate;
}

function formatDateISO(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatDateReadableIndo(isoStr) {
  if (!isoStr) return "-";
  const parts = String(isoStr).split("-");
  if (parts.length !== 3) return isoStr;
  const bulan = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];
  const day = parseInt(parts[2], 10);
  const monthIdx = parseInt(parts[1], 10) - 1;
  return `${day} ${bulan[monthIdx] || parts[1]} ${parts[0]}`;
}

/* ================= KERANJANG BELANJA + CHECKLIST ================= */
function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY) || localStorage.getItem("romance_house_cart_v1");
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      checked: item.checked !== false
    }));
  } catch (err) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  } catch (err) {
    // Abaikan jika storage penuh
  }
  updateCartBadges();
}

function getCheckedCart() {
  return getCart().filter((item) => item.checked !== false);
}

function addToCart(productId, note = "") {
  const prod = PRODUCTS.find((p) => p.id === productId);
  if (!prod) return;
  const cart = getCart();
  const cleanNote = String(note || "").trim();
  const existing = cart.find((item) => item.productId === productId && (item.note || "").trim() === cleanNote);
  if (existing) {
    existing.qty += 1;
    existing.checked = true;
  } else {
    cart.push({
      uid: `${productId}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      productId,
      qty: 1,
      note: cleanNote,
      checked: true
    });
  }
  saveCart(cart);
}

function toggleCartItemChecked(uid, isChecked) {
  const cart = getCart();
  const target = cart.find((item) => item.uid === uid);
  if (!target) return;
  target.checked = Boolean(isChecked);
  saveCart(cart);
  renderCartPage();
}

function toggleSelectAllCart(isChecked) {
  const cart = getCart().map((item) => ({ ...item, checked: Boolean(isChecked) }));
  saveCart(cart);
  renderCartPage();
}

function updateCartQty(uid, delta) {
  const cart = getCart();
  const idx = cart.findIndex((item) => item.uid === uid);
  if (idx === -1) return;
  const nextQty = cart[idx].qty + delta;
  if (nextQty <= 0) {
    cart.splice(idx, 1);
  } else {
    cart[idx].qty = nextQty;
  }
  saveCart(cart);
}

function updateCartNote(uid, note) {
  const cart = getCart();
  const target = cart.find((item) => item.uid === uid);
  if (!target) return;
  target.note = note;
  saveCart(cart);
  refreshLiveWhatsAppPreview();
}

function removeCartItem(uid) {
  const cart = getCart().filter((item) => item.uid !== uid);
  saveCart(cart);
}

function updateCartBadges() {
  const totalQty = getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = String(totalQty);
  });
}

/* ================= WHATSAPP HELPER & TEMPLATE ================= */
function getWhatsAppUrl(messageText) {
  const cleanPhone = String(ROMANCE_WA_CONFIG.phone || "").replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`;
}

function openWhatsAppConsultation(customTopic = "") {
  const minH3 = formatDateReadableIndo(formatDateISO(getMinOrderDateObj()));
  const msg = customTopic
    ? `Hai tim ${ROMANCE_WA_CONFIG.storeName} 🌸 Aku ingin konsultasi mengenai *${customTopic}* (PO minimal H-${ROMANCE_WA_CONFIG.minimalHariPO}, slot tercepat mulai ${minH3}). Boleh dibantu arahan desain, rasa, & ketersediaan tanggalnya ya kak? ✨`
    : `Hai tim ${ROMANCE_WA_CONFIG.storeName} 🌸 Aku ingin konsultasi desain custom cake (PO minimal H-${ROMANCE_WA_CONFIG.minimalHariPO}, mulai ${minH3}). Boleh minta rekomendasinya ya kak? ✨`;
  window.open(getWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
}

function generateOrderCode(prefix = "RH") {
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${y}${m}${d}-${rand}`;
}

function formatDateTimeIndo(dateObj = new Date()) {
  const tanggal = dateObj.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
  const jam = dateObj.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  return { tanggal, jam };
}

function resolveCartItems(cartEntries) {
  return cartEntries
    .map((entry) => {
      const prod = PRODUCTS.find((p) => p.id === entry.productId);
      if (!prod) return null;
      return {
        id: prod.id,
        name: prod.name,
        size: prod.size,
        portions: prod.portions || "",
        collection: prod.collection,
        price: prod.price,
        qty: entry.qty,
        subtotal: prod.price * entry.qty,
        note: (entry.note || "").trim(),
        isDimsum: Boolean(prod.isDimsum)
      };
    })
    .filter(Boolean);
}

const ROMANCE_PROMO_CODES = {
  XMASDESIGN15: {
    label: "Diskon Custom Design Natal (15%)",
    type: "percent",
    value: 15,
    minSubtotal: 0
  },
  XMASBUNDLE: {
    label: "Bundling Hemat Natal",
    type: "flat",
    value: 35000,
    minSubtotal: 250000
  },
  NATAL10: {
    label: "Promo Christmas All Menu (10%)",
    type: "percent",
    value: 10,
    minSubtotal: 0
  }
};
let activePromoCode = "";

function calculatePromoDiscount(subtotal, code) {
  const clean = String(code || "").trim().toUpperCase();
  const promo = ROMANCE_PROMO_CODES[clean];
  if (!promo || subtotal <= 0) {
    return { code: "", label: "", discount: 0, error: "" };
  }
  if (subtotal < (promo.minSubtotal || 0)) {
    return {
      code: "",
      label: "",
      discount: 0,
      error: `Minimal belanja ${formatRupiah(promo.minSubtotal)} untuk kode ${clean}.`
    };
  }
  const raw = promo.type === "percent"
    ? Math.round((subtotal * promo.value) / 100)
    : promo.value;
  return {
    code: clean,
    label: promo.label,
    discount: Math.min(raw, subtotal),
    error: ""
  };
}

function buildOrderPayload({
  cart,
  buyerName,
  buyerPhone,
  buyerAddress,
  eventDate,
  writingText,
  writingPlacement,
  isDropship,
  recipientName,
  recipientAddress,
  paymentMethod
}) {
  const now = new Date();
  const { tanggal, jam } = formatDateTimeIndo(now);
  const invoiceNo = generateOrderCode("RH");
  const items = resolveCartItems(cart);
  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const promoInfo = calculatePromoDiscount(subtotal, activePromoCode);
  const total = Math.max(0, subtotal - promoInfo.discount);

  return {
    invoiceNo,
    tanggal,
    jam,
    eventDate,
    buyerName,
    buyerPhone,
    buyerAddress,
    writingText,
    writingPlacement,
    isDropship,
    recipientName: isDropship ? recipientName : "",
    recipientAddress: isDropship ? recipientAddress : "",
    paymentMethod,
    items,
    subtotal,
    promoCode: promoInfo.code,
    promoLabel: promoInfo.label,
    discount: promoInfo.discount,
    total
  };
}

function buildWarmWhatsAppMessage(order) {
  const itemListText = order.items.length
    ? order.items
        .map((it, idx) => {
          const noteLine = it.note ? `\n     ↳ Detail/Rasa: ${it.note}` : "";
          return `${idx + 1}. ${it.name} (${it.size}) ×${it.qty} — ${formatRupiah(it.subtotal)}${noteLine}`;
        })
        .join("\n")
    : "(Belum ada item dicentang di keranjang)";

  const deliveryBlock = order.isDropship
    ? `🎁 *Dikirim sebagai Dropshipper*\n• Pemesan: ${order.buyerName} (${order.buyerPhone})\n• Alamat Pemesan: ${order.buyerAddress}\n• Penerima: *${order.recipientName}*\n• Alamat Penerima: ${order.recipientAddress}`
    : `📍 *Detail Pemesan*\n• Nama: ${order.buyerName}\n• No. WA: ${order.buyerPhone}\n• Alamat Lengkap: ${order.buyerAddress}`;

  const paymentClosing =
    order.paymentMethod === "QRIS (ShopeePay)"
      ? `Aku memesan langsung (Order Cepat) via *Barcode QRIS (ShopeePay)* untuk nota *${order.invoiceNo}*—bukti transfernya akan langsung kukirim di chat ini ya kak.`
      : `Aku memesan langsung (Order Cepat) dengan metode *Bayar via WhatsApp* untuk nota *${order.invoiceNo}*. Mohon bantu konfirmasi total & arahan pembayarannya ya kak!`;

  return `Halo *${ROMANCE_WA_CONFIG.storeName}* ✨🍰
${paymentClosing}

🧾 *No. Nota:* ${order.invoiceNo}
🗓️ *Waktu Order:* ${order.tanggal} • ${order.jam}
🎉 *Tanggal Perayaan/Kirim (Min. H-${ROMANCE_WA_CONFIG.minimalHariPO}):* ${formatDateReadableIndo(order.eventDate)}
💳 *Metode Bayar:* ${order.paymentMethod}

✍️ *Tulisan Ucapan (Wajib):* "${order.writingText}"
📌 *Penempatan Tulisan:* ${order.writingPlacement}

${deliveryBlock}

🎂 *Rincian Pesanan Terpilih:*
${itemListText}

${order.discount > 0 ? `🧾 *Subtotal:* ${formatRupiah(order.subtotal)}\n🎄 *${order.promoLabel} (${order.promoCode}):* -${formatRupiah(order.discount)}\n` : ""}💰 *Total Pembayaran:* *${formatRupiah(order.total)}*

Terima kasih banyak ${ROMANCE_WA_CONFIG.storeName}! 🌸`;
}

function buildPlainReceiptText(order) {
  const lines = [
    "==========================================",
    "             ROMANCE HOUSE",
    "    Made to Celebrate, Given with Love.",
    `    ${ROMANCE_WA_CONFIG.location}`,
    "==========================================",
    `No. Nota     : ${order.invoiceNo}`,
    `Tanggal/Jam  : ${order.tanggal}, ${order.jam}`,
    `Tgl Perayaan : ${formatDateReadableIndo(order.eventDate)} (PO Min. H-${ROMANCE_WA_CONFIG.minimalHariPO})`,
    `Pembayaran   : ${order.paymentMethod}`,
    "------------------------------------------",
    "TULISAN UCAPAN (WAJIB)",
    `Teks Ucapan  : "${order.writingText}"`,
    `Penempatan   : ${order.writingPlacement}`,
    "------------------------------------------",
    "DATA PEMESAN",
    `Nama         : ${order.buyerName}`,
    `No. WA       : ${order.buyerPhone}`,
    `Alamat       : ${order.buyerAddress}`
  ];

  if (order.isDropship) {
    lines.push(
      "------------------------------------------",
      "DROPSHIPPER / PENERIMA",
      `Penerima     : ${order.recipientName}`,
      `Alamat Kirim : ${order.recipientAddress}`
    );
  }

  lines.push("------------------------------------------", "RINCIAN PESANAN TERPILIH");
  order.items.forEach((it, i) => {
    lines.push(`${i + 1}. ${it.name} (${it.size})`);
    lines.push(`   ${it.qty} x ${formatRupiah(it.price)} = ${formatRupiah(it.subtotal)}`);
    if (it.note) {
      lines.push(`   Detail: ${it.note}`);
    }
  });

  lines.push(
    "------------------------------------------",
    ...(order.discount > 0
      ? [
          `SUBTOTAL     : ${formatRupiah(order.subtotal)}`,
          `PROMO ${order.promoCode} : -${formatRupiah(order.discount)}`
        ]
      : []),
    `TOTAL BAYAR  : ${formatRupiah(order.total)}`,
    "==========================================",
    "Terima kasih telah merayakan momen spesial",
    "bersama Romance House."
  );

  return lines.join("\n");
}

function downloadTextFile(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadReceiptTxt(order) {
  if (!order) return;
  downloadTextFile(`Nota-${order.invoiceNo}.txt`, buildPlainReceiptText(order));
}

function buildConsultPlainText(data) {
  const lines = [
    "==========================================",
    "   TIKET KONSULTASI DESAIN — ROMANCE HOUSE",
    "==========================================",
    `No. Tiket    : ${data.ticketNo}`,
    `Waktu Kirim  : ${data.tanggal}, ${data.jam}`,
    `Nama Pemesan : ${data.name}`,
    `No. WhatsApp : ${data.phone}`,
    `Rencana Tgl  : ${formatDateReadableIndo(data.eventDate)} (Min. H-${ROMANCE_WA_CONFIG.minimalHariPO})`,
    "------------------------------------------",
    "PRODUK YANG DIKONSULTASIKAN"
  ];
  data.items.forEach((it, idx) => {
    lines.push(`${idx + 1}. ${it.name} (${it.size}) x${it.qty} — ${formatRupiah(it.subtotal)}`);
    if (it.note) lines.push(`   Catatan Item: ${it.note}`);
  });
  lines.push(
    `Estimasi Subtotal Produk: ${formatRupiah(data.total)}`,
    "------------------------------------------",
    "PILIHAN RASA & DEKORASI",
    `Sponge Cake  : ${data.sponge}`,
    `Pilihan Krim : ${data.cream}`,
    `Add-on/Topp. : ${data.toppings.length ? data.toppings.join(", ") : "Tidak ada tambahan"}`,
    `Foto Ref.    : ${data.photoName || "Tidak mengunggah foto"}`,
    "------------------------------------------",
    "TULISAN UCAPAN (WAJIB)",
    `Teks Ucapan  : "${data.writingText}"`,
    `Penempatan   : ${data.writingPlacement}`,
    "------------------------------------------",
    "CERITA / REFERENSI DESAIN",
    data.story || "-",
    "=========================================="
  );
  return lines.join("\n");
}

function buildConsultWhatsAppMessage(data) {
  const itemsStr = data.items
    .map((it, idx) => `${idx + 1}. ${it.name} (${it.size}) ×${it.qty}${it.note ? ` [${it.note}]` : ""}`)
    .join("\n");

  return `Halo *${ROMANCE_WA_CONFIG.storeName}* 🌸
Aku ingin *konsultasi desain pesanan* dari keranjang website (Tiket *${data.ticketNo}*):

👤 *Nama:* ${data.name} (${data.phone})
🎉 *Rencana Tanggal (Min. H-${ROMANCE_WA_CONFIG.minimalHariPO}):* ${formatDateReadableIndo(data.eventDate)}

🎂 *Produk Terpilih:*
${itemsStr}
💰 *Estimasi Produk:* ${formatRupiah(data.total)}

🍰 *Pilihan Base & Krim:*
• Sponge Cake: ${data.sponge}
• Krim: ${data.cream}
• Tambahan Topping/Lilin: ${data.toppings.length ? data.toppings.join(", ") : "-"}

✍️ *Tulisan Ucapan:* "${data.writingText}"
📌 *Penempatan Tulisan:* ${data.writingPlacement}

📝 *Cerita / Referensi Desain:*
${data.story || "-"}${data.photoName ? `\n📷 *Foto Referensi:* ${data.photoName} (akan kukirimkan juga di chat ini)` : ""}

Mohon bantuannya untuk finalisasi desain & totalnya ya kak! ✨`;
}

/* ================= RENDER HALAMAN CART.HTML ================= */
function renderQuickAddons() {
  const box = document.getElementById("quick-addons-list");
  if (!box || typeof PRODUCTS === "undefined") return;
  const addons = PRODUCTS.filter((p) => p.id.startsWith("sweet-addon-"));
  box.innerHTML = addons
    .map(
      (a) =>
        `<button type="button" class="btn btn-secondary btn-sm" onclick="addToCart('${a.id}'); renderCartPage(); showAddedToast('${a.name.replace(/'/g, "\\'")}');">+ ${a.name.replace("Add On: ", "")} (${formatRupiah(a.price)})</button>`
    )
    .join("");
}

function appendFlavorNote(uid, flavorName) {
  const cart = getCart();
  const target = cart.find((item) => item.uid === uid);
  if (!target) return;
  const current = (target.note || "").trim();
  target.note = current ? `${current}, ${flavorName}` : `Rasa: ${flavorName}`;
  saveCart(cart);
  renderCartPage();
}

function renderCartPage() {
  const container = document.getElementById("cart-items-container");
  const totalDisplay = document.getElementById("cart-total-display");
  if (!container || !totalDisplay) return;

  const cart = getCart();

  if (!cart.length) {
    container.innerHTML = `
      <div class="info-card">
        <h3 style="font-size: 1.2rem; margin-bottom: 8px;">Keranjangmu masih kosong</h3>
        <p style="color: var(--text-muted); font-size: 0.92rem; margin-bottom: 16px;">
          Semua kue Romance House dibuat khusus berdasarkan pesanan (Pre-Order minimal H-${ROMANCE_WA_CONFIG.minimalHariPO}). Yuk jelajahi Sweet Cakes atau Savory Cakes dan masukkan produk pilihanmu ke keranjang!
        </p>
        <div style="display: flex; flex-wrap: wrap; gap: 10px;">
          <a href="sweet-cakes.html" class="btn btn-primary btn-sm">Jelajahi Sweet Cakes</a>
          <a href="savory-cakes.html" class="btn btn-secondary btn-sm">Jelajahi Savory Cakes</a>
          <a href="collection.html" class="btn btn-soft-pink btn-sm">Lihat Semua Koleksi</a>
        </div>
      </div>
    `;
    totalDisplay.textContent = formatRupiah(0);
    updateSelectedSummaries([], 0);
    refreshLiveWhatsAppPreview();
    return;
  }

  const checkedItems = cart.filter((item) => item.checked !== false);
  const allChecked = cart.length > 0 && checkedItems.length === cart.length;
  let checkedTotal = 0;

  const checklistHeaderHTML = `
    <div class="cart-checklist-bar">
      <label class="cart-select-all-label">
        <input type="checkbox" ${allChecked ? "checked" : ""} onchange="toggleSelectAllCart(this.checked)" />
        <span><strong>Pilih Semua</strong> (${checkedItems.length} dari ${cart.length} produk dicentang)</span>
      </label>
      <span class="cart-checklist-hint">Centang produk yang ingin diproses sekarang</span>
    </div>
  `;

  const itemsHTML = cart
    .map((entry) => {
      const product = PRODUCTS.find((p) => p.id === entry.productId);
      if (!product) return "";
      const isChecked = entry.checked !== false;
      const subtotal = product.price * entry.qty;
      if (isChecked) checkedTotal += subtotal;

      const isSweet = product.collection === "sweet";
      const fallbackImg = isSweet ? "images/whole cake.jpg" : "images/dimsum-cake.jpg";

      const giftSetInfo = product.isGiftSet
        ? `<div class="product-note" style="margin-bottom: 10px;">
             Gift Set dalam box berpita: pilih rasa sesuai keinginan, free lettering ucapan, free lilin &amp; pisau (Set 9 free transparent box).
           </div>`
        : "";

      const flavorQuickPick =
        (product.isMiniCake || product.isGiftSet) && typeof MINI_CAKE_FLAVORS !== "undefined"
          ? `
            <div style="margin-bottom: 10px;">
              <label class="form-label" style="font-size: 0.8rem;">Klik rasa Mini Cake (7cm) untuk disisipkan ke catatan:</label>
              <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                ${MINI_CAKE_FLAVORS.map(
                  (flv) =>
                    `<button type="button" class="btn btn-secondary btn-sm" style="padding: 4px 10px; font-size: 0.74rem;" onclick="appendFlavorNote('${entry.uid}', '${flv}')">+ ${flv}</button>`
                ).join("")}
              </div>
            </div>
          `
          : "";

      const placeholderText = product.isDimsum
        ? "Catatan tambahan untuk Dimsum Cake (tingkat pedas saus, dll)..."
        : product.isGiftSet
        ? "Pilihan rasa Mini Cake (7cm)..."
        : product.customizableBase
        ? "Pilihan Sponge Cake (Vanilla/Cokelat), Krim (Vanilla/Chocolate/Mocha/Coffee/Lainnya), atau tema warna..."
        : "Catatan tambahan untuk produk ini (opsional)...";

      return `
        <div class="cart-item-card ${isChecked ? "is-checked" : "is-unchecked"}">
          <div class="cart-item-header-row">
            <label class="cart-item-checkbox-wrap" title="Centang produk ini untuk diproses">
              <input type="checkbox" ${isChecked ? "checked" : ""} onchange="toggleCartItemChecked('${entry.uid}', this.checked)" />
            </label>

            <img
              src="${product.image}"
              alt="${escapeHTML(product.name)}"
              class="cart-item-thumb"
              onerror="this.onerror=null;this.src='${fallbackImg}';"
            />

            <div class="cart-item-info">
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 4px;">
                <span class="variant-badge ${isSweet ? "badge-sweet" : "badge-savory"}">
                  ${isSweet ? "Sweet Cake" : "Savory Cake"}
                </span>
                <span style="font-size: 0.76rem; color: var(--text-muted);">${escapeHTML(product.size)}</span>
              </div>
              <h3 style="font-size: 1.08rem; margin-bottom: 2px;">${escapeHTML(product.name)}</h3>
              ${product.portions ? `<div style="font-size: 0.78rem; color: var(--accent-pink-dark); font-weight: 600;">👥 ${escapeHTML(product.portions)}</div>` : ""}
              <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 3px;">
                ${formatRupiah(product.price)} × ${entry.qty} = <strong style="color: var(--text-espresso);">${formatRupiah(subtotal)}</strong>
              </div>
            </div>

            <button type="button" class="btn btn-secondary btn-sm" onclick="removeCartItem('${entry.uid}'); renderCartPage();" title="Hapus dari keranjang">
              Hapus
            </button>
          </div>

          ${giftSetInfo}
          ${flavorQuickPick}

          <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin: 10px 0;">
            <span style="font-size: 0.84rem; font-weight: 600;">Jumlah:</span>
            <div class="qty-controls">
              <button type="button" class="qty-btn" onclick="updateCartQty('${entry.uid}', -1); renderCartPage();" aria-label="Kurangi jumlah">−</button>
              <span style="min-width: 24px; text-align: center; font-weight: 700;">${entry.qty}</span>
              <button type="button" class="qty-btn" onclick="updateCartQty('${entry.uid}', 1); renderCartPage();" aria-label="Tambah jumlah">+</button>
            </div>
          </div>

          <div>
            <label class="form-label" style="font-size: 0.8rem;">Catatan Spesifikasi / Pilihan Sponge &amp; Krim</label>
            <textarea
              rows="2"
              class="form-control"
              placeholder="${placeholderText}"
              onchange="updateCartNote('${entry.uid}', this.value)"
            >${escapeHTML(entry.note || "")}</textarea>
          </div>
        </div>
      `;
    })
    .join("");

  container.innerHTML = checklistHeaderHTML + itemsHTML;
  totalDisplay.textContent = formatRupiah(checkedTotal);

  const resolvedChecked = resolveCartItems(checkedItems);
  updateSelectedSummaries(resolvedChecked, checkedTotal);
  updateDimsumWritingWarning();
  refreshLiveWhatsAppPreview();
}

function updateSelectedSummaries(resolvedChecked, checkedTotal) {
  const badgeEl = document.getElementById("selected-items-summary");
  if (badgeEl) {
    if (!resolvedChecked.length) {
      badgeEl.innerHTML = `<span style="color: #b42318;">Belum ada produk yang dicentang. Silakan centang minimal 1 produk di keranjang sebelah kiri.</span>`;
    } else {
      const listHtml = resolvedChecked
        .map((it) => `<li><strong>${escapeHTML(it.name)}</strong> (${escapeHTML(it.size)}) ×${it.qty} — ${formatRupiah(it.subtotal)}</li>`)
        .join("");
      badgeEl.innerHTML = `
        <div style="font-size: 0.82rem; font-weight: 700; color: var(--accent-pink-dark); margin-bottom: 4px;">
          Produk Dicentang (${resolvedChecked.length} item • Total ${formatRupiah(checkedTotal)}):
        </div>
        <ul style="margin: 0 0 0 18px; font-size: 0.82rem; color: var(--text-espresso); display: grid; gap: 3px;">${listHtml}</ul>
      `;
    }
  }
}

function updateDimsumWritingWarning() {
  const checkedItems = resolveCartItems(getCheckedCart());
  const hasDimsum = checkedItems.some((it) => it.isDimsum);

  [
    { inputId: "writing-text", counterId: "direct-dimsum-counter" },
    { inputId: "consult-writing-text", counterId: "consult-dimsum-counter" }
  ].forEach(({ inputId, counterId }) => {
    const inputEl = document.getElementById(inputId);
    const counterEl = document.getElementById(counterId);
    if (!inputEl || !counterEl) return;
    if (!hasDimsum) {
      counterEl.style.display = "none";
      return;
    }
    const words = countWords(inputEl.value);
    counterEl.style.display = "block";
    counterEl.style.color = words > 15 ? "#b42318" : "var(--text-muted)";
    counterEl.textContent = `Khusus pesanan Dimsum Cake — jumlah kata ucapan: ${words} / 15 kata maksimal`;
  });
}

function refreshLiveWhatsAppPreview() {
  const previewEl = document.getElementById("wa-live-preview");
  if (!previewEl) return;

  const checkedCart = getCheckedCart();
  const buyerName = document.getElementById("buyer-name")?.value.trim() || "(Isi Nama Pemesan)";
  const buyerPhone = document.getElementById("buyer-phone")?.value.trim() || "(Isi No. WhatsApp)";
  const buyerAddress = document.getElementById("buyer-address")?.value.trim() || "(Isi Alamat Lengkap)";
  const eventDate = document.getElementById("event-date")?.value || formatDateISO(getMinOrderDateObj());
  const writingText = document.getElementById("writing-text")?.value.trim() || "(Wajib diisi)";
  const writingPlacement =
    document.querySelector('input[name="writing-placement"]:checked')?.value || "(Wajib pilih 1 dari 3 penempatan)";
  const isDropship = document.getElementById("is-dropshipper")?.checked || false;
  const recipientName = document.getElementById("recipient-name")?.value.trim() || "(Isi Nama Penerima)";
  const recipientAddress = document.getElementById("recipient-address")?.value.trim() || "(Isi Alamat Penerima)";
  const paymentMethod =
    document.querySelector('input[name="payment-method"]:checked')?.value || "QRIS (ShopeePay)";

  const draftOrder = buildOrderPayload({
    cart: checkedCart,
    buyerName,
    buyerPhone,
    buyerAddress,
    eventDate,
    writingText,
    writingPlacement,
    isDropship,
    recipientName,
    recipientAddress,
    paymentMethod
  });

  previewEl.textContent = buildWarmWhatsAppMessage(draftOrder);
}

function renderInvoiceHTML(order, waUrl) {
  const rowsHTML = order.items
    .map(
      (it, idx) => `
      <tr>
        <td>
          <strong>${idx + 1}. ${escapeHTML(it.name)}</strong> (${escapeHTML(it.size)})<br />
          <span style="font-size: 0.78rem; color: var(--text-muted);">${it.qty} × ${formatRupiah(it.price)}</span>
          ${it.note ? `<div style="font-size: 0.78rem; color: var(--accent-rose-dark); margin-top: 2px;">Detail: ${escapeHTML(it.note)}</div>` : ""}
        </td>
        <td style="font-weight: 700; vertical-align: top;">${formatRupiah(it.subtotal)}</td>
      </tr>
    `
    )
    .join("");

  const dropshipHTML = order.isDropship
    ? `
      <div style="background: var(--bg-blush); padding: 10px 12px; border-radius: 10px; font-size: 0.82rem; margin-bottom: 12px;">
        <strong>Dropshipper Aktif</strong><br />
        Penerima: <strong>${escapeHTML(order.recipientName)}</strong> • Alamat: ${escapeHTML(order.recipientAddress)}
      </div>
    `
    : "";

  return `
    <div id="printable-invoice" class="invoice-card">
      <div class="invoice-header">
        <div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.25rem; font-weight: 700;">Romance House</div>
          <div style="font-size: 0.76rem; color: var(--text-muted); font-style: italic;">Made to Celebrate, Given with Love. • ${ROMANCE_WA_CONFIG.location}</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 0.75rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; color: var(--accent-rose-dark);">Nota Order Cepat</div>
          <div style="font-size: 0.86rem; font-weight: 700;">${order.invoiceNo}</div>
        </div>
      </div>

      <div class="invoice-meta-grid">
        <div><strong>Tanggal &amp; Jam:</strong><br />${order.tanggal}<br />${order.jam}</div>
        <div><strong>Tgl Perayaan/Kirim:</strong><br />${formatDateReadableIndo(order.eventDate)}</div>
        <div><strong>Metode Bayar:</strong><br />${escapeHTML(order.paymentMethod)}</div>
        <div><strong>Pemesan:</strong><br />${escapeHTML(order.buyerName)} (${escapeHTML(order.buyerPhone)})<br /><span style="color: var(--text-muted);">${escapeHTML(order.buyerAddress)}</span></div>
      </div>

      <div style="background: #fdf2f5; border: 1px solid var(--border-soft); padding: 10px 12px; border-radius: 12px; font-size: 0.83rem; margin-bottom: 12px;">
        <strong>Tulisan Ucapan:</strong> “${escapeHTML(order.writingText)}”<br />
        <strong>Penempatan Tulisan:</strong> ${escapeHTML(order.writingPlacement)}
      </div>

      ${dropshipHTML}

      <table class="invoice-table">
        <thead>
          <tr>
            <th>Spesifikasi Item Terpilih</th>
            <th>Subtotal</th>
          </tr>
        </thead>
        <tbody>${rowsHTML}</tbody>
      </table>

      <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 8px; font-size: 1rem;">
        <strong>Total Pembayaran</strong>
        <strong style="font-size: 1.15rem; color: var(--accent-rose-dark);">${formatRupiah(order.total)}</strong>
      </div>

      <div class="no-print" style="margin-top: 14px; display: flex; flex-wrap: wrap; gap: 8px;">
        <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">Simpan / Cetak PDF</button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="downloadReceiptTxt(latestOrderData)">Unduh Nota (.TXT)</button>
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">💬 Kirim Konfirmasi ke WhatsApp</a>
      </div>
    </div>
  `;
}

function renderWebConsultSummaryHTML(data, waUrl) {
  const itemsHTML = data.items
    .map(
      (it, idx) =>
        `<li><strong>${idx + 1}. ${escapeHTML(it.name)}</strong> (${escapeHTML(it.size)}) ×${it.qty} — ${formatRupiah(it.subtotal)}${it.note ? `<br /><span style="font-size:0.78rem;color:var(--text-muted);">Detail: ${escapeHTML(it.note)}</span>` : ""}</li>`
    )
    .join("");

  const photoHTML = data.photoDataUrl
    ? `
      <div style="margin-top: 12px;">
        <div style="font-size: 0.82rem; font-weight: 700; margin-bottom: 6px;">Foto Referensi Desain (${escapeHTML(data.photoName)}):</div>
        <img src="${data.photoDataUrl}" alt="Referensi desain" style="max-height: 220px; border-radius: 14px; border: 1px solid var(--border-soft); object-fit: cover;" />
      </div>
    `
    : `<div style="font-size: 0.82rem; color: var(--text-muted); margin-top: 8px;">Foto referensi: Tidak diunggah</div>`;

  return `
    <div id="printable-invoice" class="invoice-card">
      <div class="invoice-header">
        <div>
          <div style="font-family: 'Playfair Display', Georgia, serif; font-size: 1.25rem; font-weight: 700;">Tiket Konsultasi Desain Web</div>
          <div style="font-size: 0.78rem; color: #1c7c48; font-weight: 600;">✓ Detail konsultasimu tercatat rapi &amp; siap ditinjau tim Romance House</div>
        </div>
        <div style="text-align: right;">
          <div style="font-size: 0.74rem; font-weight: 700; text-transform: uppercase; color: var(--accent-pink-dark);">No. Tiket</div>
          <div style="font-size: 0.88rem; font-weight: 700;">${data.ticketNo}</div>
        </div>
      </div>

      <div class="invoice-meta-grid">
        <div><strong>Nama &amp; WA:</strong><br />${escapeHTML(data.name)}<br />${escapeHTML(data.phone)}</div>
        <div><strong>Rencana Tanggal (Min. H-3):</strong><br />${formatDateReadableIndo(data.eventDate)}</div>
        <div><strong>Sponge Cake &amp; Krim:</strong><br />${escapeHTML(data.sponge)}<br />${escapeHTML(data.cream)}</div>
      </div>

      <div style="background: var(--bg-blush); padding: 12px; border-radius: 12px; font-size: 0.84rem; margin-bottom: 12px;">
        <strong>Produk yang Dikonsultasikan (Estimasi ${formatRupiah(data.total)}):</strong>
        <ul style="margin: 6px 0 0 18px; display: grid; gap: 4px;">${itemsHTML}</ul>
      </div>

      <div style="display: grid; gap: 6px; font-size: 0.84rem;">
        <div><strong>Tambahan Topping / Lilin / Topper:</strong> ${data.toppings.length ? escapeHTML(data.toppings.join(", ")) : "Tidak ada"}</div>
        <div><strong>Tulisan Ucapan:</strong> “${escapeHTML(data.writingText)}”</div>
        <div><strong>Penempatan Tulisan:</strong> ${escapeHTML(data.writingPlacement)}</div>
        <div><strong>Cerita / Referensi Desain:</strong> ${escapeHTML(data.story || "-")}</div>
      </div>

      ${photoHTML}

      <div class="no-print" style="margin-top: 16px; display: flex; flex-wrap: wrap; gap: 8px;">
        <button type="button" class="btn btn-primary btn-sm" onclick="window.print()">Cetak / Simpan PDF</button>
        <button type="button" class="btn btn-secondary btn-sm" onclick="downloadTextFile('Konsultasi-${data.ticketNo}.txt', buildConsultPlainText(latestConsultData))">Unduh Ringkasan (.TXT)</button>
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-wa btn-sm">💬 Teruskan ke WhatsApp Admin (Opsional)</a>
      </div>
    </div>
  `;
}

function initCartCheckoutPage() {
  const checkoutForm = document.getElementById("checkout-form");
  if (!checkoutForm) return;

  renderQuickAddons();
  renderCartPage();

  // Render opsi topping pada form konsultasi web
  const toppingsBox = document.getElementById("consult-toppings-list");
  if (toppingsBox && typeof CONSULT_TOPPING_OPTIONS !== "undefined") {
    toppingsBox.innerHTML = CONSULT_TOPPING_OPTIONS.map(
      (opt, idx) => `
      <label class="option-pill-check">
        <input type="checkbox" name="consult-topping" value="${escapeHTML(opt)}" id="ctop-${idx}" />
        <span>${escapeHTML(opt)}</span>
      </label>
    `
    ).join("");
  }

  // Set tanggal minimal otomatis H-3 pada kedua jalur
  const minISO = formatDateISO(getMinOrderDateObj());
  ["event-date", "consult-event-date"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.min = minISO;
      if (!el.value || el.value < minISO) el.value = minISO;
    }
  });
  document.querySelectorAll("[data-min-po-label]").forEach((el) => {
    el.textContent = formatDateReadableIndo(minISO);
  });

  // Set gambar QRIS
  const qrisImg = document.getElementById("qris-image-el");
  const qrisTitle = document.getElementById("qris-label-el");
  if (qrisImg) qrisImg.src = ROMANCE_WA_CONFIG.qrisImage;
  if (qrisTitle) qrisTitle.textContent = ROMANCE_WA_CONFIG.qrisLabel;

  // Switching 2 Jalur Utama: Langsung Bayar vs Konsultasi
  const tabBtns = document.querySelectorAll("[data-cart-mode-tab]");
  const directPanel = document.getElementById("panel-mode-direct");
  const consultPanel = document.getElementById("panel-mode-consult");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.cartModeTab;
      tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      if (directPanel) directPanel.hidden = mode !== "direct";
      if (consultPanel) consultPanel.hidden = mode !== "consult";
    });
  });

  // Switching Sub-jalur di dalam Konsultasi: WhatsApp vs Form Web
  const subBtns = document.querySelectorAll("[data-consult-sub-tab]");
  const subWaPanel = document.getElementById("consult-sub-wa");
  const subWebPanel = document.getElementById("consult-sub-web");
  subBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const sub = btn.dataset.consultSubTab;
      subBtns.forEach((b) => b.classList.toggle("active", b === btn));
      if (subWaPanel) subWaPanel.hidden = sub !== "wa";
      if (subWebPanel) subWebPanel.hidden = sub !== "web";
    });
  });

  // Toggle input Krim "Lainnya" pada Form Konsultasi Web
  const consultCreamSelect = document.getElementById("consult-cream");
  const consultCreamOtherWrap = document.getElementById("consult-cream-other-wrap");
  if (consultCreamSelect && consultCreamOtherWrap) {
    const syncCreamOther = () => {
      consultCreamOtherWrap.style.display = consultCreamSelect.value === "Lainnya" ? "block" : "none";
    };
    consultCreamSelect.addEventListener("change", syncCreamOther);
    syncCreamOther();
  }

  // Preview Upload Foto Referensi Desain di Cart
  const fileInput = document.getElementById("consult-design-file");
  const previewWrap = document.getElementById("consult-design-preview-wrap");
  const previewImg = document.getElementById("consult-design-preview");
  const previewName = document.getElementById("consult-design-filename");
  if (fileInput && previewWrap && previewImg) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) {
        uploadedCartPhotoDataUrl = "";
        uploadedCartPhotoName = "";
        previewWrap.style.display = "none";
        return;
      }
      uploadedCartPhotoName = file.name;
      const reader = new FileReader();
      reader.onload = (ev) => {
        uploadedCartPhotoDataUrl = String(ev.target.result || "");
        previewImg.src = uploadedCartPhotoDataUrl;
        if (previewName) previewName.textContent = file.name;
        previewWrap.style.display = "block";
      };
      reader.readAsDataURL(file);
    });
  }

  // Tombol Konsultasi Cepat via WhatsApp dari Keranjang
  const cartConsultWaBtn = document.getElementById("cart-consult-wa-btn");
  if (cartConsultWaBtn) {
    cartConsultWaBtn.addEventListener("click", () => {
      const checked = resolveCartItems(getCheckedCart());
      if (!checked.length) {
        alert("Centang minimal 1 produk di keranjang terlebih dahulu untuk dikonsultasikan.");
        return;
      }
      const total = checked.reduce((s, i) => s + i.subtotal, 0);
      const listStr = checked
        .map((it, idx) => `${idx + 1}. ${it.name} (${it.size}) ×${it.qty}${it.note ? ` — Detail: ${it.note}` : ""}`)
        .join("\n");
      const quickNote = document.getElementById("wa-consult-quick-note")?.value.trim() || "";
      const msg = `Halo *${ROMANCE_WA_CONFIG.storeName}* 🌸
Aku ingin *konsultasi pesanan* terlebih dahulu untuk produk yang sudah kupilih di keranjang website:

${listStr}
💰 Estimasi Produk: ${formatRupiah(total)}${quickNote ? `\n\n📝 Catatan / Pertanyaan:\n${quickNote}` : ""}

Boleh dibantu diskusi desain, pilihan rasa, & slot PO (minimal H-${ROMANCE_WA_CONFIG.minimalHariPO}) ya kak? ✨`;
      window.open(getWhatsAppUrl(msg), "_blank", "noopener,noreferrer");
    });
  }

  // Form Konsultasi Langsung di Website (Jalur 2B)
  const webConsultForm = document.getElementById("cart-web-consult-form");
  const webConsultSummary = document.getElementById("web-consult-summary");
  if (webConsultForm && webConsultSummary) {
    webConsultForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const checkedEntries = getCheckedCart();
      const checkedItems = resolveCartItems(checkedEntries);
      if (!checkedItems.length) {
        alert("Centang minimal 1 produk di keranjang sebelah kiri terlebih dahulu.");
        return;
      }

      const name = document.getElementById("consult-name").value.trim();
      const phone = document.getElementById("consult-phone").value.trim();
      const eventDate = document.getElementById("consult-event-date").value;
      const sponge = document.getElementById("consult-sponge").value;
      const creamBase = document.getElementById("consult-cream").value;
      const creamOther = document.getElementById("consult-cream-other")?.value.trim() || "";
      const writingText = document.getElementById("consult-writing-text").value.trim();
      const writingPlacement = document.querySelector('input[name="consult-writing-placement"]:checked')?.value || "";
      const story = document.getElementById("consult-story").value.trim();
      const toppings = Array.from(document.querySelectorAll('input[name="consult-topping"]:checked')).map((el) => el.value);

      if (!name || !phone || !eventDate) {
        alert("Mohon lengkapi Nama Pemesan, No. WhatsApp, dan Rencana Tanggal Acara.");
        return;
      }

      const currentMinISO = formatDateISO(getMinOrderDateObj());
      if (eventDate < currentMinISO) {
        alert(`Pre-Order minimal H-${ROMANCE_WA_CONFIG.minimalHariPO} (paling cepat ${formatDateReadableIndo(currentMinISO)}).`);
        return;
      }

      if (creamBase === "Lainnya" && !creamOther) {
        alert("Kamu memilih Krim 'Lainnya'. Mohon tuliskan varian krim yang diinginkan.");
        return;
      }

      if (!writingText || !writingPlacement) {
        alert("Kolom Tulisan Ucapan dan Penempatan Tulisan (di atas kue / papan alas / kartu ucapan) wajib diisi.");
        return;
      }

      if (checkedItems.some((it) => it.isDimsum) && countWords(writingText) > 15) {
        alert("Terdapat Dimsum Cake yang dicentang—ucapan maksimal 15 kata.");
        return;
      }

      const now = new Date();
      const { tanggal, jam } = formatDateTimeIndo(now);
      const total = checkedItems.reduce((s, it) => s + it.subtotal, 0);

      const consultPayload = {
        ticketNo: generateOrderCode("KONS"),
        tanggal,
        jam,
        name,
        phone,
        eventDate,
        sponge,
        cream: creamBase === "Lainnya" ? `Lainnya (${creamOther})` : creamBase,
        toppings,
        writingText,
        writingPlacement,
        story,
        photoDataUrl: uploadedCartPhotoDataUrl,
        photoName: uploadedCartPhotoName,
        items: checkedItems,
        total
      };

      latestConsultData = consultPayload;
      const waUrl = getWhatsAppUrl(buildConsultWhatsAppMessage(consultPayload));
      webConsultSummary.style.display = "block";
      webConsultSummary.innerHTML = renderWebConsultSummaryHTML(consultPayload, waUrl);
      webConsultSummary.scrollIntoView({ behavior: "smooth", block: "nearest" });
      showAddedToast(`Tiket konsultasi ${consultPayload.ticketNo} berhasil dibuat!`);
    });
  }

  // Jalur 1: Form Langsung Bayar (Order Cepat)
  const dropshipCheckbox = document.getElementById("is-dropshipper");
  const dropshipFields = document.getElementById("dropshipper-fields");
  const qrisPanel = document.getElementById("qris-payment-panel");
  const submitBtn = document.getElementById("submit-order-btn");
  const paymentRadios = document.querySelectorAll('input[name="payment-method"]');
  const summaryBox = document.getElementById("checkout-summary");
  const copyTemplateBtn = document.getElementById("copy-wa-template-btn");

  function syncPaymentUI() {
    const selected = document.querySelector('input[name="payment-method"]:checked')?.value;
    if (selected === "Bayar via WhatsApp") {
      if (qrisPanel) qrisPanel.style.display = "none";
      if (submitBtn) submitBtn.textContent = "💬 Order Cepat & Bayar via WhatsApp";
    } else {
      if (qrisPanel) qrisPanel.style.display = "grid";
      if (submitBtn) submitBtn.textContent = "💬 Bayar QRIS, Buat Nota & Kirim ke WhatsApp";
    }
    refreshLiveWhatsAppPreview();
  }

  paymentRadios.forEach((radio) => radio.addEventListener("change", syncPaymentUI));
  syncPaymentUI();

  if (dropshipCheckbox) {
    dropshipCheckbox.addEventListener("change", () => {
      dropshipFields.style.display = dropshipCheckbox.checked ? "block" : "none";
      refreshLiveWhatsAppPreview();
    });
  }

  [
    "buyer-name", "buyer-phone", "buyer-address", "event-date",
    "writing-text", "recipient-name", "recipient-address"
  ].forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", () => {
        updateDimsumWritingWarning();
        refreshLiveWhatsAppPreview();
      });
      el.addEventListener("change", refreshLiveWhatsAppPreview);
    }
  });

  document.querySelectorAll('input[name="writing-placement"]').forEach((r) => {
    r.addEventListener("change", refreshLiveWhatsAppPreview);
  });

  const consultWritingEl = document.getElementById("consult-writing-text");
  if (consultWritingEl) {
    consultWritingEl.addEventListener("input", updateDimsumWritingWarning);
  }

  if (copyTemplateBtn) {
    copyTemplateBtn.addEventListener("click", () => {
      const text = document.getElementById("wa-live-preview")?.textContent || "";
      navigator.clipboard?.writeText(text).then(() => {
        showAddedToast("Template pesan WhatsApp berhasil disalin!");
      });
    });
  }

  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const checkedCart = getCheckedCart();
    if (!checkedCart.length) {
      alert("Centang minimal 1 produk di keranjang sebelah kiri untuk melanjutkan pembayaran.");
      return;
    }

    const buyerName = document.getElementById("buyer-name").value.trim();
    const buyerPhone = document.getElementById("buyer-phone").value.trim();
    const buyerAddress = document.getElementById("buyer-address").value.trim();
    const eventDate = document.getElementById("event-date").value;
    const writingText = document.getElementById("writing-text").value.trim();
    const writingPlacement = document.querySelector('input[name="writing-placement"]:checked')?.value || "";
    const isDropship = dropshipCheckbox.checked;
    const recipientName = document.getElementById("recipient-name").value.trim();
    const recipientAddress = document.getElementById("recipient-address").value.trim();
    const paymentMethod =
      document.querySelector('input[name="payment-method"]:checked')?.value || "QRIS (ShopeePay)";

    if (!buyerName || !buyerPhone || !buyerAddress || !eventDate) {
      alert("Mohon lengkapi Nama Pemesan, Nomor Telepon, Alamat Lengkap (Blok/Gang), dan Tanggal Perayaan.");
      return;
    }

    if (!writingText || !writingPlacement) {
      alert("Kolom Tulisan Ucapan dan 3 Opsi Penempatan Tulisan (Di atas kue / Di papan alas / Di kartu ucapan) wajib diisi.");
      return;
    }

    const currentMinISO = formatDateISO(getMinOrderDateObj());
    if (eventDate < currentMinISO) {
      alert(
        `Maaf, seluruh pesanan Romance House dibuat custom (Made by Order) dengan ketentuan Pre-Order minimal H-${ROMANCE_WA_CONFIG.minimalHariPO} (paling cepat tanggal ${formatDateReadableIndo(currentMinISO)}).`
      );
      return;
    }

    if (isDropship && (!recipientName || !recipientAddress)) {
      alert("Karena opsi Dropshipper aktif, mohon lengkapi Nama Penerima dan Alamat Lengkap Penerima.");
      return;
    }

    const resolved = resolveCartItems(checkedCart);
    if (resolved.some((it) => it.isDimsum) && countWords(writingText) > 15) {
      alert("Terdapat Dimsum Cake yang dicentang—ucapan maksimal 15 kata.");
      return;
    }

    const order = buildOrderPayload({
      cart: checkedCart,
      buyerName,
      buyerPhone,
      buyerAddress,
      eventDate,
      writingText,
      writingPlacement,
      isDropship,
      recipientName,
      recipientAddress,
      paymentMethod
    });

    latestOrderData = order;
    const waMessage = buildWarmWhatsAppMessage(order);
    const waUrl = getWhatsAppUrl(waMessage);

    summaryBox.style.display = "block";
    summaryBox.innerHTML = renderInvoiceHTML(order, waUrl);
    summaryBox.scrollIntoView({ behavior: "smooth", block: "nearest" });

    window.open(waUrl, "_blank", "noopener,noreferrer");
  });
}

try {
  localStorage.setItem(STORAGE_ORDERS_KEY, localStorage.getItem(STORAGE_ORDERS_KEY) || "[]");
} catch (err) {
  // Abaikan
}
