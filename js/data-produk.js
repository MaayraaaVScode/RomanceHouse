/* =========================================================================
   ROMANCE HOUSE - JS/DATA-PRODUK.JS
   Data Katalog Lengkap (38 Produk), Estimasi Porsi, Galeri & Opsi Kustomisasi
   -------------------------------------------------------------------------
   Petunjuk Edit di VS Code:
   - Ubah harga pada `price:` tanpa titik dan tanpa "Rp" (contoh: 380000).
   - Ubah estimasi porsi pada `portions:`.
   - Produk dengan `customizableBase: true` (Whole Cake, Flower/2 Tier Cake,
     & Roll Cake) menampilkan pilihan Sponge Cake & Krim di Detail & Konsultasi.
   ========================================================================= */

const WHOLE_CAKE_PREFERENCES = [
  { src: "images/whole cake.jpg", label: "Whole Cake — Model 1 (Soft Pink Floral)" },
  { src: "images/whole cake 3.jpg", label: "Whole Cake — Model 2 (Pastel Aesthetic)" },
  { src: "images/whole cake 4.jpg", label: "Whole Cake — Model 3 (Elegant Ribbon & Rose)" },
  { src: "images/whole cake 5.jpg", label: "Whole Cake — Model 4 (Celebration Floral)" },
  { src: "images/half cake.jpg", label: "Whole Cake — Model 5 (Half Cake Korean Style)" },
  { src: "images/Special cake (brownies series).jpg", label: "Whole Cake — Model 6 (Special Brownies Series)" }
];

const TIER_CAKE_PREFERENCES = [
  { src: "images/2 tier cake.jpg", label: "Flower / Tier Cake — Model TIGR (Putih & Pink Floral)" },
  { src: "images/flower cake.jpg", label: "Flower / Tier Cake — Model TIRB (Pink Pita & Bunga • Best Selling)" },
  { src: "images/2 tier cake TISB.webp", label: "Flower / Tier Cake — Model TISB (Pastel Ungu Muda & Berry)" },
  { src: "images/flower cake 2.jpg", label: "Flower / Tier Cake — Model TIOC (Putih Bunga Anggrek • Best Selling)" },
  { src: "images/flower cake 3.jpg", label: "Flower / Tier Cake — Referensi Dekorasi Floral Bertingkat" }
];

const PRODUCTS = [
  // ================= SIGNATURE STRAWBERRY =================
  {
    id: "sweet-signature-strawberry",
    name: "Signature Strawberry",
    collection: "sweet",
    category: "whole-cake",
    size: "Custom Size • 7 Model",
    portions: "Ideal untuk 4 – 10 orang (menyesuaikan diameter)",
    price: 380000,
    image: "images/Signature strawberry.jpg",
    customizableBase: true,
    customLabel: "Whole Cake & Signature",
    gallery: [
      { src: "images/Signature strawberry.jpg", label: "Signature Strawberry — Model 1" },
      { src: "images/Signature strawberry 2.jpg", label: "Signature Strawberry — Model 2" },
      { src: "images/Signature strawberry 3.jpg", label: "Signature Strawberry — Model 3" },
      { src: "images/Signature strawberry 4.jpg", label: "Signature Strawberry — Model 4" },
      { src: "images/Signature strawberry 5.jpg", label: "Signature Strawberry — Model 5" },
      { src: "images/Signature strawberry 6.jpg", label: "Signature Strawberry — Model 6" },
      { src: "images/Signature strawberry 7.jpg", label: "Signature Strawberry — Model 7" }
    ],
    description: "Koleksi kue spesial bertema buah strawberry segar dengan 7 pilihan referensi model cantik. Bebas pilih sponge cake serta krim favoritmu.",
    isDimsum: false
  },

  // ================= WHOLE CAKE SERIES =================
  {
    id: "sweet-whole-small",
    name: "Whole Cake Small",
    collection: "sweet",
    category: "whole-cake",
    size: "⌀ 14cm",
    portions: "Ideal untuk 2 – 4 orang",
    price: 350000,
    image: "images/whole cake.jpg",
    customizableBase: true,
    customLabel: "Whole Cake",
    gallery: WHOLE_CAKE_PREFERENCES,
    description: "Custom birthday cake ukuran compact ⌀ 14cm yang pas untuk perayaan intim atau kejutan personal. Bebas pilih sponge cake dan jenis krim.",
    isDimsum: false
  },
  {
    id: "sweet-whole-medium",
    name: "Whole Cake Medium",
    collection: "sweet",
    category: "whole-cake",
    size: "⌀ 18cm",
    portions: "Ideal untuk 4 – 6 orang",
    price: 400000,
    image: "images/whole cake 3.jpg",
    customizableBase: true,
    customLabel: "Whole Cake",
    gallery: WHOLE_CAKE_PREFERENCES,
    description: "Custom birthday cake ukuran favorit ⌀ 18cm untuk kejutan hangat bersama keluarga kecil maupun sahabat. Bebas custom sponge cake & krim.",
    isDimsum: false
  },
  {
    id: "sweet-whole-large",
    name: "Whole Cake Large",
    collection: "sweet",
    category: "whole-cake",
    size: "⌀ 20cm",
    portions: "Ideal untuk 6 – 10 orang",
    price: 450000,
    image: "images/whole cake 4.jpg",
    customizableBase: true,
    customLabel: "Whole Cake",
    gallery: WHOLE_CAKE_PREFERENCES,
    description: "Custom birthday cake ukuran ⌀ 20cm dengan ruang dekorasi dan ucapan yang luas. Bebas memilih sponge cake serta krim lembut favoritmu.",
    isDimsum: false
  },
  {
    id: "sweet-whole-xxl",
    name: "Whole Cake XXL",
    collection: "sweet",
    category: "whole-cake",
    size: "⌀ 26cm",
    portions: "Ideal untuk 12 – 18 orang",
    price: 600000,
    image: "images/whole cake 5.jpg",
    customizableBase: true,
    customLabel: "Whole Cake",
    gallery: WHOLE_CAKE_PREFERENCES,
    description: "Custom birthday cake ukuran besar ⌀ 26cm untuk acara kumpul ramai bersama keluarga besar atau rekan kantor.",
    isDimsum: false
  },

  // ================= FLOWER & 2 TIER CAKE SERIES =================
  {
    id: "sweet-two-tier-tigr",
    name: "2 Tier Flower Cake TIGR",
    collection: "sweet",
    category: "flower-cake",
    size: "⌀ 16cm & 14cm",
    portions: "Ideal untuk 8 – 14 orang",
    price: 475000,
    image: "images/2 tier cake.jpg",
    customizableBase: true,
    customLabel: "Flower / 2 Tier Cake",
    gallery: TIER_CAKE_PREFERENCES,
    description: "Flower cake bertingkat dua nuansa putih & pink dengan dekorasi floral lembut. Bebas pilih sponge cake serta varian krim favorit.",
    isDimsum: false
  },
  {
    id: "sweet-two-tier-tirb",
    name: "2 Tier Flower Cake TIRB",
    collection: "sweet",
    category: "flower-cake",
    size: "⌀ 16cm & 14cm • Best Selling",
    portions: "Ideal untuk 8 – 14 orang",
    price: 460000,
    image: "images/flower cake.jpg",
    customizableBase: true,
    customLabel: "Flower / 2 Tier Cake",
    gallery: TIER_CAKE_PREFERENCES,
    description: "Flower cake bertingkat dua nuansa soft pink dengan aksen pita dan rangkaian bunga cantik. Best selling untuk ulang tahun & lamaran.",
    isDimsum: false
  },
  {
    id: "sweet-two-tier-tisb",
    name: "2 Tier Flower Cake TISB",
    collection: "sweet",
    category: "flower-cake",
    size: "⌀ 16cm & 14cm",
    portions: "Ideal untuk 8 – 14 orang",
    price: 525000,
    image: "images/2 tier cake TISB.webp",
    customizableBase: true,
    customLabel: "Flower / 2 Tier Cake",
    gallery: TIER_CAKE_PREFERENCES,
    description: "Flower cake bertingkat dua nuansa pastel ungu muda dengan topping buah beri/stroberi segar, dekorasi bunga, dan papan ucapan elegan.",
    isDimsum: false
  },
  {
    id: "sweet-two-tier-tioc",
    name: "2 Tier Flower Cake TIOC",
    collection: "sweet",
    category: "flower-cake",
    size: "⌀ 16cm & 14cm • Best Selling",
    portions: "Ideal untuk 8 – 14 orang",
    price: 475000,
    image: "images/flower cake 2.jpg",
    customizableBase: true,
    customLabel: "Flower / 2 Tier Cake",
    gallery: TIER_CAKE_PREFERENCES,
    description: "Flower cake bertingkat dua putih bersih dengan dekorasi bunga anggrek ungu-magenta yang anggun dan mewah.",
    isDimsum: false
  },

  // ================= ROLL CAKE =================
  {
    id: "sweet-roll-cake",
    name: "Roll Cake",
    collection: "sweet",
    category: "roll-cake",
    size: "1 Roll • Custom Dekorasi",
    portions: "Ideal untuk 6 – 8 potong (4 – 6 orang)",
    price: 280000,
    image: "images/roll cake.jpg",
    customizableBase: true,
    customLabel: "Roll Cake",
    gallery: [
      { src: "images/roll cake.jpg", label: "Roll Cake — Referensi Model 1" },
      { src: "images/roll cake 2.jpg", label: "Roll Cake — Referensi Model 2" }
    ],
    description: "Roll cake lembut dengan dekorasi estetik untuk kejutan ulang tahun maupun hantaran manis. Bebas pilih sponge cake serta varian krim.",
    isDimsum: false
  },

  // ================= MONOGRAM, BROWNIES, CHEESECAKE, MINI CAKE & GIFT SET =================
  {
    id: "sweet-monogram-1",
    name: "Whole Cake Monogram 1 Huruf",
    collection: "sweet",
    category: "whole-cake",
    size: "1 Huruf Custom",
    portions: "Ideal untuk 4 – 6 orang",
    price: 350000,
    image: "images/monokrom cake.jpg",
    customizableBase: true,
    customLabel: "Whole Cake Monogram",
    description: "Kue berbentuk 1 huruf inisial custom yang personal dan estetik. Bebas pilih sponge cake & krim sesuai selera.",
    isDimsum: false
  },
  {
    id: "sweet-monogram-2",
    name: "Whole Cake Monogram 2 Huruf",
    collection: "sweet",
    category: "whole-cake",
    size: "2 Huruf Custom",
    portions: "Ideal untuk 8 – 12 orang",
    price: 600000,
    image: "images/2 monokrom cake.jpg",
    customizableBase: true,
    customLabel: "Whole Cake Monogram",
    description: "Kue berbentuk 2 huruf inisial custom untuk merayakan ulang tahun, pasangan, atau momen spesial dua tokoh.",
    isDimsum: false
  },
  {
    id: "sweet-brownies-l",
    name: "Fudgy Brownies L Mix Topping",
    collection: "sweet",
    category: "brownies-cheese",
    size: "15 potong • 20x10cm",
    portions: "Ideal untuk 5 – 8 orang (15 potong)",
    price: 250000,
    image: "images/brownies cake L.jpg",
    description: "Fudgy brownies nyoklat pekat dengan pilihan mix topping rapi berukuran 20x10cm berisi 15 potong.",
    isDimsum: false
  },
  {
    id: "sweet-brownies-xl",
    name: "Fudgy Brownies XL Mix Topping",
    collection: "sweet",
    category: "brownies-cheese",
    size: "25 potong • 20x20cm",
    portions: "Ideal untuk 10 – 15 orang (25 potong)",
    price: 320000,
    image: "images/brownies cake XL.jpg",
    description: "Fudgy brownies ukuran besar 20x20cm isi 25 potong dengan aneka mix topping untuk berbagi lebih banyak.",
    isDimsum: false
  },
  {
    id: "sweet-bcc-brownie",
    name: "Burn Cheese Cake Brownie",
    collection: "sweet",
    category: "brownies-cheese",
    size: "⌀ 18cm",
    portions: "Ideal untuk 6 – 8 orang",
    price: 125000,
    image: "images/Burn cheese cake brownie.jpg",
    description: "Perpaduan burnt cheesecake creamy dan lapisan fudgy brownie ukuran ⌀ 18cm yang rich dan lembut.",
    isDimsum: false
  },
  {
    id: "sweet-bcc",
    name: "Burn Cheese Cake",
    collection: "sweet",
    category: "brownies-cheese",
    size: "⌀ 18cm",
    portions: "Ideal untuk 6 – 8 orang",
    price: 125000,
    image: "images/Burn cheese cake.jpg",
    description: "Burnt cheesecake lembut dengan permukaan karamel panggang khas ukuran ⌀ 18cm.",
    isDimsum: false
  },
  {
    id: "sweet-mini-cake-7cm",
    name: "Signature Mini Cakes",
    collection: "sweet",
    category: "brownies-cheese",
    size: "⌀ 7cm",
    portions: "Ideal untuk 1 orang (Personal)",
    price: 45000,
    image: "images/Signature mini cakes.jpg",
    description: "Mini cake ukuran personal ⌀ 7cm dengan 10 pilihan rasa spesial yang dapat disesuaikan dengan selera penerima.",
    isDimsum: false,
    isMiniCake: true
  },
  {
    id: "sweet-gift-set-4",
    name: "Gift Set Mini Cake — Set 4",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Set 4 (4 pcs • ⌀ 7cm)",
    portions: "Ideal untuk 2 – 4 orang (4 pcs)",
    price: 165000,
    image: "images/Gift set mini cake – set 4.jpg",
    description: "4 pcs Signature Mini Cakes dalam box berpita cantik, bebas pilih 10 varian rasa, free lettering ucapan, lilin & pisau.",
    isDimsum: false,
    isGiftSet: true
  },
  {
    id: "sweet-gift-set-6",
    name: "Gift Set Mini Cake — Set 6",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Set 6 (6 pcs • ⌀ 7cm)",
    portions: "Ideal untuk 4 – 6 orang (6 pcs)",
    price: 220000,
    image: "images/Gift set mini cake – set 6.jpg",
    description: "6 pcs Signature Mini Cakes dalam box berpita, bebas pilih rasa sesuai keinginan, free lettering ucapan, lilin & pisau.",
    isDimsum: false,
    isGiftSet: true
  },
  {
    id: "sweet-gift-set-7",
    name: "Gift Set Mini Cake — Set 7",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Set 7 (7 pcs • ⌀ 7cm)",
    portions: "Ideal untuk 5 – 7 orang (7 pcs)",
    price: 250000,
    image: "images/Gift set mini cake – set 7.jpg",
    description: "7 pcs Signature Mini Cakes dalam box berpita cantik, bebas pilih rasa, free lettering ucapan, lilin & pisau.",
    isDimsum: false,
    isGiftSet: true
  },
  {
    id: "sweet-gift-set-9",
    name: "Gift Set Mini Cake — Set 9",
    collection: "sweet",
    category: "brownies-cheese",
    size: "Set 9 (9 pcs • Free Transparent Box)",
    portions: "Ideal untuk 7 – 9 orang (9 pcs)",
    price: 310000,
    image: "images/Gift set mini cake – set 9.jpg",
    description: "9 pcs Signature Mini Cakes dalam box berpita dengan bonus Free Transparent Box, bebas pilih rasa, free lettering ucapan, lilin & pisau.",
    isDimsum: false,
    isGiftSet: true
  },

  // ================= ADD ONS =================
  {
    id: "sweet-addon-transparent-box",
    name: "Add On: Transparent Box",
    collection: "sweet",
    category: "addon",
    size: "1 Box",
    portions: "Kemasan pelengkap untuk 1 cake / gift set",
    price: 10000,
    image: "images/packaging.jpg",
    description: "Kemasan kotak mika transparan yang membuat tampilan kue terlihat semakin mewah saat diserahkan.",
    isDimsum: false
  },
  {
    id: "sweet-addon-choco-plate",
    name: "Add On: Lempengan Cokelat",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    portions: "Pelengkap dekorasi ucapan di atas kue",
    price: 10000,
    image: "images/lempengan coklat.jpg",
    description: "Lempengan cokelat dekorasi untuk menempatkan tulisan ucapan cantik di atas kue.",
    isDimsum: false
  },
  {
    id: "sweet-addon-strawberry",
    name: "Add On: Strawberry",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    portions: "Tambahan topping buah segar per pcs",
    price: 3000,
    image: "images/Signature strawberry.jpg",
    description: "Tambahan topping buah strawberry segar untuk mempermanis tampilan kue.",
    isDimsum: false
  },
  {
    id: "sweet-addon-cherry",
    name: "Add On: Cherry",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    portions: "Tambahan topping buah segar per pcs",
    price: 3000,
    image: "images/Signature strawberry 3.jpg",
    description: "Tambahan topping buah cherry segar untuk aksen klasik di atas kue.",
    isDimsum: false
  },
  {
    id: "sweet-addon-number-candle",
    name: "Add On: Lilin Angka",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    portions: "Tulis angka yang diinginkan di catatan",
    price: 8000,
    image: "images/lilin panjang.png",
    description: "Lilin angka ulang tahun estetik (tulis angka yang dibutuhkan di catatan pesanan).",
    isDimsum: false
  },
  {
    id: "sweet-addon-gold-candle",
    name: "Add On: Lilin Gold Panjang",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    portions: "Lilin panjang warna gold elegan",
    price: 6000,
    image: "images/lilin panjang.png",
    description: "Lilin panjang ramping bernuansa gold yang cocok untuk gaya Korean & floral cake.",
    isDimsum: false
  },
  {
    id: "sweet-addon-acrylic-topper",
    name: "Add On: Acrylic Topper “Happy Birthday”",
    collection: "sweet",
    category: "addon",
    size: "1 pcs",
    portions: "Topper akrilik siap tancap di atas kue",
    price: 10000,
    image: "images/acrylic topper “happy birthday”.jpg",
    description: "Topper akrilik elegan bertuliskan “Happy Birthday” untuk mempercantik foto tiup lilin.",
    isDimsum: false
  },

  // ================= VARIAN SAVORY CAKE =================
  {
    id: "savory-dimsum-love",
    name: "Dimsum Cake Love",
    collection: "savory",
    category: "dimsum",
    size: "10 pcs • Bentuk Hati",
    portions: "Ideal untuk 2 – 3 orang (10 pcs)",
    price: 70000,
    image: "images/dimsum-love.png",
    description: "Susunan dimsum gurih berbentuk hati isi 10 pcs lengkap dengan saus spesial. Cocok untuk kejutan anti-mainstream (ucapan maks. 15 kata).",
    isDimsum: true
  },
  {
    id: "savory-dimsum-premium",
    name: "Dimsum Cake Premium",
    collection: "savory",
    category: "dimsum",
    size: "16 pcs",
    portions: "Ideal untuk 4 – 5 orang (16 pcs)",
    price: 95000,
    image: "images/dimsum-cake-premium.png",
    description: "Kreasi dimsum cake isi 16 pcs bertingkat meriah dengan saus spesial untuk perayaan ulang tahun gurih (ucapan maks. 15 kata).",
    isDimsum: true
  },
  {
    id: "savory-dimsum-bulat",
    name: "Dimsum Cake Bulat",
    collection: "savory",
    category: "dimsum",
    size: "19 pcs",
    portions: "Ideal untuk 5 – 7 orang (19 pcs)",
    price: 115000,
    image: "images/dimsum-cake.jpg",
    description: "Dimsum cake formasi bulat isi 19 pcs yang puas disantap bersama teman atau keluarga (ucapan maks. 15 kata).",
    isDimsum: true
  },
  {
    id: "savory-salted-egg",
    name: "Salted Egg Chicken 'Cake'",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    portions: "Ideal untuk 4 – 6 orang",
    price: 95000,
    image: "images/salted-egg-chicken.jpg",
    description: "Savory cake ukuran ⌀ 18cm dengan ayam saus telur asin gurih creamy yang bikin ketagihan.",
    isDimsum: false
  },
  {
    id: "savory-indomie",
    name: "Indomie Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    portions: "Ideal untuk 4 – 6 orang",
    price: 55000,
    image: "images/mie cake.jpg",
    description: "Kreasi cake unik berbahan Indomie ukuran ⌀ 18cm (boleh custom varian Indomie favorit) untuk kejutan ulang tahun seru.",
    isDimsum: false
  },
  {
    id: "savory-pempek",
    name: "Pempek Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm + Cuko 250ml",
    portions: "Ideal untuk 4 – 6 orang",
    price: 170000,
    image: "images/pempk cake.webp",
    description: "Rangkaian pempek lenjer, pempek kulit, pempek adaan, pempek keriting, dan pempek kapal selam lengkap dengan kuah cuko 250ml.",
    isDimsum: false
  },
  {
    id: "savory-sushi",
    name: "Roll Sushi Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm • 19 pcs",
    portions: "Ideal untuk 4 – 6 orang (19 pcs)",
    price: 200000,
    image: "images/sushi cake.jpg",
    description: "Susunan roll sushi cake ukuran ⌀ 18cm berisi 19 potong yang cantik, segar, dan siap jadi pusat perhatian di meja acara.",
    isDimsum: false
  },
  {
    id: "savory-honeycomb-pasta",
    name: "Honeycomb Pasta Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    portions: "Ideal untuk 4 – 6 orang",
    price: 185000,
    image: "images/honeycomb cake.jpg",
    description: "Pasta panggang bergaya sarang lebah (honeycomb) ukuran ⌀ 18cm dengan saus creamy gurih khas.",
    isDimsum: false
  },
  {
    id: "savory-siomay",
    name: "Siomay Ikan Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    portions: "Ideal untuk 4 – 6 orang",
    price: 175000,
    image: "images/siomay cake.jpg",
    description: "Siomay ikan, kubis, pare, kentang, telur, tahu, dan pangsit goreng/basah dalam sajian cake ⌀ 18cm lengkap dengan bumbu kacang.",
    isDimsum: false
  },
  {
    id: "savory-salad-sayur",
    name: "Wrapped Salad Sayur Cake",
    collection: "savory",
    category: "savory-main",
    size: "⌀ 18cm",
    portions: "Ideal untuk 4 – 6 orang",
    price: 185000,
    image: "images/wrapped salad sayur cake.jpg",
    description: "Kreasi wrapped salad sayur segar bergaya cake ukuran ⌀ 18cm untuk pilihan perayaan yang lebih ringan dan sehat.",
    isDimsum: false
  }
];
