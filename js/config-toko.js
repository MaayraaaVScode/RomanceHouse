/* =========================================================================
   ROMANCE HOUSE - JS/CONFIG-TOKO.JS
   Pengaturan Toko, WhatsApp, Aturan PO Min. H-3, Lokasi, QRIS & Opsi Custom
   ========================================================================= */

const ROMANCE_WA_CONFIG = {
  // Nomor WhatsApp Admin Romance House (awali dengan 62 tanpa tanda + atau spasi)
  phone: "6282136793126",
  phoneDisplay: "0821-3679-3126",

  storeName: "Romance House",
  tagline: "Made to Celebrate, Given with Love.",
  location: "Grogol, Sukoharjo (Area Solo Raya)",
  operatingHours: "Senin – Minggu, 09.00 – 20.00 WIB",

  // Minimal hari Pre-Order (3 = minimal pemesanan H-3 sebelum tanggal acara)
  minimalHariPO: 3,
  earliestSlotDate: "2026-12-13",

  // File gambar Barcode QRIS (ShopeePay)
  qrisImage: "images/qris-shopeepay.svg",
  qrisLabel: "QRIS (ShopeePay) — Romance House"
};

// 10 Varian Rasa Signature Mini Cakes (Size 7cm) & Gift Set
const MINI_CAKE_FLAVORS = [
  "Dark Cherry Forest",
  "Cookies and Cream",
  "Mon Chizu",
  "Lychee Blush",
  "Berrychoco",
  "Blueberry Cremia",
  "Mochamissu",
  "Strawberry Milk",
  "Choco Truffle",
  "Matcha Berry"
];

// Pilihan Sponge Cake khusus Whole Cake, Flower / 2 Tier Cake & Roll Cake
const SPONGE_CAKE_OPTIONS = [
  "Vanilla Sponge",
  "Cokelat Sponge"
];

// Pilihan Krim khusus Whole Cake, Flower / 2 Tier Cake & Roll Cake
const CREAM_OPTIONS = [
  "Vanilla Cream",
  "Chocolate Cream",
  "Mocha Cream",
  "Coffee Cream",
  "Lainnya"
];

// 3 Opsi Wajib Penempatan Tulisan Ucapan
const WRITING_PLACEMENTS = [
  { value: "Di atas kue (On Cake)", label: "Ditulis langsung di atas kue (On Cake)" },
  { value: "Di papan alas kue (Cake Board)", label: "Ditulis di papan alas kue (Cake Board)" },
  { value: "Di kartu ucapan (Greeting Card)", label: "Ditulis di kartu ucapan (Greeting Card)" }
];

// Tambahan Topping / Lilin / Topper untuk Form Konsultasi Web
const CONSULT_TOPPING_OPTIONS = [
  "Lilin Angka (+Rp 8.000/pcs)",
  "Lilin Gold Panjang (+Rp 6.000/pcs)",
  "Acrylic Topper 'Happy Birthday' (+Rp 10.000)",
  "Topping Buah Strawberry (+Rp 3.000/pcs)",
  "Topping Buah Cherry (+Rp 3.000/pcs)",
  "Lempengan Cokelat (+Rp 10.000)",
  "Transparent Box (+Rp 10.000)"
];
