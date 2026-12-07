/* ==========================================================================
   SKOOP — E-Koperasi SMA Negeri 1 Siau Barat
   File: js/products.js
   Deskripsi: Single Source of Truth (SSOT) kategori resmi, katalog 16 produk
              beserta foto asli di assets/images/, deduplikasi deterministik,
              dan migrasi localStorage berbasis versi (non-destruktif).
   ========================================================================== */

const STORAGE_PRODUCTS_KEY = "skoop_products_v1";
const LEGACY_STORAGE_PRODUCTS_KEY = "bekal_products_v1";
const STORAGE_CATALOG_VERSION_KEY = "skoop_catalog_schema_version";
const LEGACY_STORAGE_CATALOG_VERSION_KEY = "bekal_catalog_schema_version";
const CATALOG_SCHEMA_VERSION = 3;

const SKOOP_INFO = {
  brand: "SKOOP",
  namaLengkap: "SKOOP — E-Koperasi SMA Negeri 1 Siau Barat",
  tagline: "Belanja mudah, dukung kebutuhan belajar.",
  jamLayanan: "Senin–Jumat, 07.30–13.00 WITA"
};

function migrateLegacyStorageKey(newKey, oldKey, storageObj = localStorage) {
  try {
    if (!storageObj) return;
    if (storageObj.getItem(newKey) === null) {
      const legacyVal = storageObj.getItem(oldKey);
      if (legacyVal !== null) {
        storageObj.setItem(newKey, legacyVal);
      }
    }
  } catch (error) {
    // Abaikan jika penyimpanan lokal dibatasi
  }
}

const ORDER_STATUSES = [
  "Menunggu",
  "Diproses",
  "Siap Diambil",
  "Selesai"
];

/* Single Source of Truth (SSOT) daftar kategori resmi SKOOP */
const PRODUCT_CATEGORIES = Object.freeze([
  "Buku & Kertas",
  "Alat Tulis",
  "Perlengkapan Ujian",
  "Penyimpanan",
  "Atribut Sekolah",
  "Seragam & Olahraga"
]);

const CATEGORY_CAPTIONS = Object.freeze({
  "Buku & Kertas": "Buku tulis, buku gambar, sampul",
  "Alat Tulis": "Pulpen, pensil 2B, spidol kelas",
  "Perlengkapan Ujian": "Penghapus karet & penggaris 30 cm",
  "Penyimpanan": "Map kertas & map kancing folio",
  "Atribut Sekolah": "Topi, dasi, ikat pinggang, kaus kaki",
  "Seragam & Olahraga": "Kemeja putih SMA & setelan olahraga"
});

const CATEGORY_META = PRODUCT_CATEGORIES.map((name) => ({
  name,
  caption: CATEGORY_CAPTIONS[name] || ""
}));

const CATEGORIES = ["Semua", ...PRODUCT_CATEGORIES];

const DEFAULT_SIZED_CATEGORIES = new Set(["Seragam & Olahraga"]);
const DEFAULT_UNIFORM_SIZES = Object.freeze(["S", "M", "L", "XL", "XXL"]);

const CATALOG_IMAGE_OPTIONS = [
  { value: "assets/images/buku-tulis-sidu.png", label: "Buku Tulis Sinar Dunia" },
  { value: "assets/images/buku-gambar-sidu-a4.png", label: "Buku Gambar Sinar Dunia A4" },
  { value: "assets/images/sampul-buku-cokelat.png", label: "Sampul Buku Cokelat" },
  { value: "assets/images/pulpen-standard-ae7.png", label: "Pulpen Standard AE7" },
  { value: "assets/images/pensil-faber-castell-2b.png", label: "Pensil Faber-Castell 2B" },
  { value: "assets/images/spidol-snowman-bg12.png", label: "Spidol Snowman BG-12" },
  { value: "assets/images/penghapus-faber-castell-b40.png", label: "Penghapus Faber-Castell B40" },
  { value: "assets/images/penggaris-butterfly-30cm.png", label: "Penggaris Butterfly 30 cm" },
  { value: "assets/images/map-karton-biola-5002.png", label: "Map Karton Biola 5002" },
  { value: "assets/images/map-plastik-dataflex.png", label: "Map Plastik Kancing Dataflex" },
  { value: "assets/images/topi-osis-sma.jpg", label: "Topi OSIS SMA Abu-Abu Bordir" },
  { value: "assets/images/dasi-osis-sma.jpg", label: "Dasi OSIS SMA Abu-Abu" },
  { value: "assets/images/ikat-pinggang-osis.jpg", label: "Ikat Pinggang OSIS SMA Hitam" },
  { value: "assets/images/kaus-kaki-sekolah.jpg", label: "Kaus Kaki Sekolah Putih Telapak Hitam" },
  { value: "assets/images/kemeja-putih-sma.jpg", label: "Kemeja Seragam Putih Lengan Pendek SMA" },
  { value: "assets/images/baju-olahraga-sma.jpg", label: "Setelan Baju Olahraga SMA" }
];

const VALID_CATALOG_IMAGE_SET = new Set(CATALOG_IMAGE_OPTIONS.map((opt) => opt.value));

const LEGACY_SVG_TO_PHOTO = {
  notebook: "assets/images/buku-tulis-sidu.png",
  sketchbook: "assets/images/buku-gambar-sidu-a4.png",
  cover: "assets/images/sampul-buku-cokelat.png",
  pen: "assets/images/pulpen-standard-ae7.png",
  pencil: "assets/images/pensil-faber-castell-2b.png",
  marker: "assets/images/spidol-snowman-bg12.png",
  eraser: "assets/images/penghapus-faber-castell-b40.png",
  ruler: "assets/images/penggaris-butterfly-30cm.png",
  folderPaper: "assets/images/map-karton-biola-5002.png",
  folderPlastic: "assets/images/map-plastik-dataflex.png"
};

const DEFAULT_PRODUCTS = [
  {
    id: "PRD-01",
    name: "Buku Tulis Sinar Dunia 38 Lembar",
    category: "Buku & Kertas",
    price: 4500,
    unit: "pcs",
    stock: 48,
    sold: 84,
    featured: true,
    shortDesc: "Buku tulis Sinar Dunia bergaris 38 lembar dengan kertas putih tebal 70 gsm.",
    description:
      "Buku tulis Sinar Dunia (SiDU) ukuran kuarto standar dengan kertas putih cerah 70 gsm yang halus sehingga tinta pulpen tidak tembus ke halaman belakang. Ideal untuk catatan harian seluruh mata pelajaran.",
    specs: [
      { label: "Merek", value: "Sinar Dunia (SiDU)" },
      { label: "Jumlah Isi", value: "38 lembar bergaris" },
      { label: "Ukuran", value: "Kuarto (16 × 21 cm)" },
      { label: "Satuan Jual", value: "1 buku" }
    ],
    image: "assets/images/buku-tulis-sidu.png"
  },
  {
    id: "PRD-02",
    name: "Buku Gambar Sinar Dunia A4 10 Lembar",
    category: "Buku & Kertas",
    price: 6000,
    unit: "pcs",
    stock: 30,
    sold: 27,
    featured: false,
    shortDesc: "Buku gambar Sinar Dunia ukuran A4 isi 10 lembar kertas tebal untuk seni budaya.",
    description:
      "Buku gambar Sinar Dunia berformat A4 dengan kertas gambar putih bertekstur halus dan tebal, nyaman digunakan untuk pensil grafit, pensil warna, krayon, maupun spidol gambar.",
    specs: [
      { label: "Merek", value: "Sinar Dunia (SiDU)" },
      { label: "Ukuran", value: "A4 (21 × 29,7 cm)" },
      { label: "Jumlah Isi", value: "10 lembar kertas gambar" },
      { label: "Satuan Jual", value: "1 buku" }
    ],
    image: "assets/images/buku-gambar-sidu-a4.png"
  },
  {
    id: "PRD-03",
    name: "Sampul Buku Cokelat Polos Ukuran Kuarto (Isi 10)",
    category: "Buku & Kertas",
    price: 5000,
    unit: "pak",
    stock: 40,
    sold: 41,
    featured: true,
    shortDesc: "Paket 10 lembar sampul kertas kraft cokelat polos ukuran buku tulis kuarto.",
    description:
      "Sampul kertas kraft cokelat polos yang kuat, rapi, dan mudah dilipat untuk melindungi sampul buku tulis kuarto dari lipatan serta kotoran sepanjang semester.",
    specs: [
      { label: "Isi Kemasan", value: "10 lembar per pak" },
      { label: "Material", value: "Kertas kraft cokelat polos" },
      { label: "Kecocokan", value: "Buku tulis ukuran kuarto" },
      { label: "Satuan Jual", value: "1 pak" }
    ],
    image: "assets/images/sampul-buku-cokelat.png"
  },
  {
    id: "PRD-04",
    name: "Pulpen Standard AE7 Hitam 0,5 mm",
    category: "Alat Tulis",
    price: 3000,
    unit: "pcs",
    stock: 65,
    sold: 116,
    featured: true,
    shortDesc: "Pulpen Standard AE7 Alfa Tip 0,5 mm tinta hitam dengan aliran halus dan cepat kering.",
    description:
      "Pulpen Standard AE7 0,5 mm berbobot ringan dengan mata pena presisi untuk mencatat cepat maupun ulangan tertulis. Tinta hitam pekat mengalir lancar tanpa macet.",
    specs: [
      { label: "Merek / Seri", value: "Standard AE7" },
      { label: "Warna Tinta", value: "Hitam pekat" },
      { label: "Ukuran Ujung Pena", value: "0,5 mm (Alfa Tip)" },
      { label: "Satuan Jual", value: "1 batang" }
    ],
    image: "assets/images/pulpen-standard-ae7.png"
  },
  {
    id: "PRD-05",
    name: "Pensil Faber-Castell Castell 9000 2B",
    category: "Alat Tulis",
    price: 5000,
    unit: "pcs",
    stock: 52,
    sold: 63,
    featured: true,
    shortDesc: "Pensil grafit Faber-Castell Castell 9000 2B hitam pekat standar LJK ujian.",
    description:
      "Pensil grafit Faber-Castell Castell 9000 2B dengan teknologi SV Bonding agar inti grafit tidak mudah patah saat diraut. Terbaca jelas oleh pemindai komputer untuk pengisian LJK ujian.",
    specs: [
      { label: "Merek / Seri", value: "Faber-Castell Castell 9000" },
      { label: "Tingkat Kehitaman", value: "2B (standar LJK)" },
      { label: "Keunggulan", value: "SV Bonding anti patah" },
      { label: "Satuan Jual", value: "1 batang" }
    ],
    image: "assets/images/pensil-faber-castell-2b.png"
  },
  {
    id: "PRD-06",
    name: "Spidol Whiteboard Snowman BG-12 Hitam",
    category: "Alat Tulis",
    price: 9000,
    unit: "pcs",
    stock: 8,
    sold: 19,
    featured: false,
    shortDesc: "Spidol papan tulis Snowman BG-12 tinta hitam pekat mudah dihapus untuk kelas.",
    description:
      "Spidol whiteboard Snowman BG-12 dengan warna tinta hitam tajam yang mudah terbaca dari seluruh sudut kelas, cepat kering, dan mudah dihapus bersih tanpa meninggalkan bekas.",
    specs: [
      { label: "Merek / Seri", value: "Snowman BG-12" },
      { label: "Jenis Tinta", value: "Boardmarker (mudah dihapus)" },
      { label: "Warna Tinta", value: "Hitam" },
      { label: "Satuan Jual", value: "1 batang" }
    ],
    image: "assets/images/spidol-snowman-bg12.png"
  },
  {
    id: "PRD-07",
    name: "Penghapus Faber-Castell Dust Free B40 Putih",
    category: "Perlengkapan Ujian",
    price: 2500,
    unit: "pcs",
    stock: 60,
    sold: 54,
    featured: false,
    shortDesc: "Penghapus karet putih Faber-Castell Dust Free B40 lembut dan minim serpihan.",
    description:
      "Penghapus Faber-Castell Dust Free B40 berwarna putih dengan selongsong pelindung kertas. Menghapus goresan pensil 2B secara bersih tanpa merusak permukaan lembar jawaban ujian.",
    specs: [
      { label: "Merek / Seri", value: "Faber-Castell Dust Free B40" },
      { label: "Warna", value: "Putih dengan selongsong" },
      { label: "Karakteristik", value: "Minim serpihan debu" },
      { label: "Satuan Jual", value: "1 buah" }
    ],
    image: "assets/images/penghapus-faber-castell-b40.png"
  },
  {
    id: "PRD-08",
    name: "Penggaris Plastik Transparan Butterfly 30 cm",
    category: "Perlengkapan Ujian",
    price: 3500,
    unit: "pcs",
    stock: 44,
    sold: 38,
    featured: true,
    shortDesc: "Penggaris plastik bening Butterfly 30 cm dengan skala sentimeter dan milimeter presisi.",
    description:
      "Penggaris plastik transparan merek Butterfly sepanjang 30 cm dengan cetakan garis skala tajam yang tidak mudah pudar. Praktis untuk membuat tabel, garis tepi, dan diagram.",
    specs: [
      { label: "Merek", value: "Butterfly" },
      { label: "Panjang Skala", value: "30 cm (cm & mm)" },
      { label: "Material", value: "Plastik bening kaku" },
      { label: "Satuan Jual", value: "1 buah" }
    ],
    image: "assets/images/penggaris-butterfly-30cm.png"
  },
  {
    id: "PRD-09",
    name: "Map Kertas Karton Biola 5002 Folio (F4)",
    category: "Penyimpanan",
    price: 3000,
    unit: "pcs",
    stock: 70,
    sold: 72,
    featured: false,
    shortDesc: "Map kertas karton Biola 5002 ukuran folio (F4) untuk pengumpulan tugas dan berkas.",
    description:
      "Map dokumen berbahan kertas karton tebal Biola seri 5002 ukuran folio (F4) yang kokoh untuk menata makalah, lembar tugas, dan berkas administrasi sekolah agar tetap rapi.",
    specs: [
      { label: "Merek / Seri", value: "Biola 5002" },
      { label: "Ukuran Berkas", value: "Folio / F4" },
      { label: "Material", value: "Karton buffalo tebal" },
      { label: "Satuan Jual", value: "1 lembar" }
    ],
    image: "assets/images/map-karton-biola-5002.png"
  },
  {
    id: "PRD-10",
    name: "Map Plastik Kancing Dataflex Folio (F4)",
    category: "Penyimpanan",
    price: 3500,
    unit: "pcs",
    stock: 6,
    sold: 46,
    featured: false,
    shortDesc: "Map plastik transparan berkancing Dataflex ukuran folio tahan percikan air.",
    description:
      "Map plastik polipropilena transparan merek Dataflex dilengkapi kancing pengunci presisi untuk melindungi fotokopi materi, lembar ujian, dan dokumen penting dari lipatan maupun kelembapan.",
    specs: [
      { label: "Merek", value: "Dataflex" },
      { label: "Ukuran Berkas", value: "Folio / F4" },
      { label: "Pengunci", value: "Kancing plastik (snap button)" },
      { label: "Satuan Jual", value: "1 buah" }
    ],
    image: "assets/images/map-plastik-dataflex.png"
  },
  {
    id: "PRD-11",
    name: "Topi OSIS SMA Abu-Abu Bordir",
    category: "Atribut Sekolah",
    price: 15000,
    unit: "pcs",
    stock: 35,
    sold: 48,
    featured: true,
    shortDesc: "Topi sekolah SMA warna abu-abu dengan bordir emblem Tut Wuri Handayani rapi dan pengatur belakang.",
    description:
      "Topi seragam SMA berwarna abu-abu berbahan katun drill tebal yang nyaman dikenakan saat upacara bendera. Dilengkapi bordir emblem Tut Wuri Handayani timbul yang kuat serta perekat pengatur lingkar kepala.",
    specs: [
      { label: "Warna", value: "Abu-abu standar SMA" },
      { label: "Logo", value: "Bordir Tut Wuri Handayani" },
      { label: "Material", value: "Katun drill tebal" },
      { label: "Satuan Jual", value: "1 pcs" }
    ],
    image: "assets/images/topi-osis-sma.jpg"
  },
  {
    id: "PRD-12",
    name: "Dasi OSIS SMA Abu-Abu",
    category: "Atribut Sekolah",
    price: 12000,
    unit: "pcs",
    stock: 42,
    sold: 56,
    featured: false,
    shortDesc: "Dasi seragam SMA abu-abu dengan bordir logo Tut Wuri Handayani dan jahitan presisi.",
    description:
      "Dasi seragam resmi siswa SMA berwarna abu-abu dengan bahan halus yang tidak mudah kusut dan bordir logo Tut Wuri Handayani di bagian bawah. Nyaman dipakai sepanjang jam belajar.",
    specs: [
      { label: "Warna", value: "Abu-abu standar SMA" },
      { label: "Logo", value: "Bordir Tut Wuri Handayani" },
      { label: "Material", value: "Kain seragam famatex" },
      { label: "Satuan Jual", value: "1 pcs" }
    ],
    image: "assets/images/dasi-osis-sma.jpg"
  },
  {
    id: "PRD-13",
    name: "Ikat Pinggang OSIS SMA Hitam",
    category: "Atribut Sekolah",
    price: 18000,
    unit: "pcs",
    stock: 30,
    sold: 37,
    featured: false,
    shortDesc: "Ikat pinggang sekolah hitam lebar 3 cm dengan kepala gesper logam berlogo OSIS SMA.",
    description:
      "Ikat pinggang standar tata tertib SMA berbahan nilon rajut tebal warna hitam pekat dengan kepala gesper jepit logam kokoh berlogo OSIS. Panjang tali mudah disesuaikan dengan lingkar pinggang siswa.",
    specs: [
      { label: "Warna Tali", value: "Hitam polos" },
      { label: "Kepala Gesper", value: "Logam jepit berlogo OSIS" },
      { label: "Lebar Tali", value: "3 cm (panjang ±110 cm)" },
      { label: "Satuan Jual", value: "1 pcs" }
    ],
    image: "assets/images/ikat-pinggang-osis.jpg"
  },
  {
    id: "PRD-14",
    name: "Kaus Kaki Sekolah Putih Telapak Hitam",
    category: "Atribut Sekolah",
    price: 10000,
    unit: "pasang",
    stock: 50,
    sold: 69,
    featured: false,
    shortDesc: "Kaus kaki sekolah SMA putih bersih dengan bagian telapak hitam anti kotor dan bahan elastis.",
    description:
      "Kaus kaki siswa SMA berwarna putih dengan telapak kaki hitam agar tidak mudah terlihat kusam. Terbuat dari campuran katun lembut dan spandeks elastis yang menyerap keringat serta nyaman dipakai seharian.",
    specs: [
      { label: "Warna", value: "Putih dengan telapak hitam" },
      { label: "Ukuran", value: "All size remaja / SMA (38–42)" },
      { label: "Material", value: "Katun PE & spandeks elastis" },
      { label: "Satuan Jual", value: "1 pasang" }
    ],
    image: "assets/images/kaus-kaki-sekolah.jpg"
  },
  {
    id: "PRD-15",
    name: "Kemeja Seragam Putih Lengan Pendek SMA",
    category: "Seragam & Olahraga",
    price: 85000,
    unit: "pcs",
    stock: 24,
    sold: 33,
    featured: true,
    sizes: ["S", "M", "L", "XL", "XXL"],
    shortDesc: "Kemeja seragam putih lengan pendek SMA bahan katun oxford adem dengan saku dada rapi.",
    description:
      "Kemeja seragam harian SMA warna putih bersih lengan pendek berbahan katun oxford berkualitas yang tebal, tidak menerawang, dan sejuk saat dipakai. Tersedia pilihan ukuran S hingga XXL untuk siswa putra maupun putri.",
    specs: [
      { label: "Model", value: "Kemeja putih lengan pendek" },
      { label: "Material", value: "Katun oxford tebal & adem" },
      { label: "Pilihan Ukuran", value: "S, M, L, XL, XXL" },
      { label: "Satuan Jual", value: "1 pcs" }
    ],
    image: "assets/images/kemeja-putih-sma.jpg"
  },
  {
    id: "PRD-16",
    name: "Setelan Baju Olahraga SMA",
    category: "Seragam & Olahraga",
    price: 145000,
    unit: "stel",
    stock: 20,
    sold: 29,
    featured: true,
    sizes: ["S", "M", "L", "XL", "XXL"],
    shortDesc: "Setelan kaos lengan panjang dan celana training olahraga SMA bahan adem dan lentur.",
    description:
      "Satu set seragam olahraga SMA terdiri atas kaos berkerah lengan panjang bernuansa merah-hitam-putih dan celana training panjang berpinggang karet. Nyaman menyerap keringat untuk kegiatan PJOK dan senam sekolah.",
    specs: [
      { label: "Kelengkapan", value: "1 baju olahraga + 1 celana training" },
      { label: "Material", value: "Katun PE combed & celana diadora" },
      { label: "Pilihan Ukuran", value: "S, M, L, XL, XXL" },
      { label: "Satuan Jual", value: "1 stel" }
    ],
    image: "assets/images/baju-olahraga-sma.jpg"
  }
];

function isValidCategory(category) {
  return PRODUCT_CATEGORIES.includes(String(category || "").trim());
}

function isSizedCategory(category) {
  return DEFAULT_SIZED_CATEGORIES.has(String(category || "").trim());
}

function isUploadedPhotoDataUrl(val) {
  return /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(String(val || "").trim());
}

function isLocalAssetImagePath(val) {
  const str = String(val || "").trim();
  if (!str || str.includes("..")) return false;
  return /^assets\/images\/[^\\/:*?"<>|\r\n]+\.(png|jpe?g|webp|gif)$/i.test(str);
}

function isValidProductImage(val) {
  const str = String(val || "").trim();
  if (!str) return false;
  if (str.startsWith("data:image/svg+xml")) return false;
  return VALID_CATALOG_IMAGE_SET.has(str) || isLocalAssetImagePath(str) || isUploadedPhotoDataUrl(str);
}

function isCorruptedFallbackImage(imgPath, productId) {
  const str = String(imgPath || "").trim().toLowerCase();
  const id = String(productId || "").trim().toUpperCase();
  if (!str || id === "PRD-01") return false;
  return (
    str === "assets/images/buku.png" ||
    str === "assets/images/buku-tulis-sidu.png" ||
    str.endsWith("/buku.png")
  );
}

function resolveProductImage(rawImage, legacySvgType, defaultProd = null) {
  const cleaned = String(rawImage || "").trim();
  if (isValidProductImage(cleaned)) {
    return cleaned;
  }
  if (defaultProd && defaultProd.image) {
    return defaultProd.image;
  }
  if (legacySvgType && LEGACY_SVG_TO_PHOTO[legacySvgType]) {
    return LEGACY_SVG_TO_PHOTO[legacySvgType];
  }
  return CATALOG_IMAGE_OPTIONS[0].value;
}

function hydrateProduct(raw) {
  const id = String(raw && raw.id ? raw.id : "PRD-00").trim();
  const defaultProd = DEFAULT_PRODUCTS.find((d) => d.id === id) || null;
  const rawCategory = String(raw && raw.category ? raw.category : "").trim();
  const validCategory = isValidCategory(rawCategory)
    ? rawCategory
    : defaultProd
      ? defaultProd.category
      : PRODUCT_CATEGORIES[0];
  const unit = String((raw && raw.unit) || (defaultProd && defaultProd.unit) || "pcs").trim() || "pcs";
  const shortDesc = String((raw && raw.shortDesc) || (defaultProd && defaultProd.shortDesc) || "").trim();
  const description = String((raw && raw.description) || shortDesc).trim();

  const specs =
    Array.isArray(raw && raw.specs) && raw.specs.length > 0
      ? raw.specs
      : defaultProd && Array.isArray(defaultProd.specs)
        ? defaultProd.specs.map((s) => ({ ...s }))
        : [
            { label: "Kategori", value: validCategory },
            { label: "Satuan Jual", value: `1 ${unit}` },
            { label: "Ketersediaan", value: "Katalog Koperasi SKOOP" }
          ];

  const resolvedImage = resolveProductImage(
    raw && (raw.image || raw.localImage),
    raw && raw.svgType,
    defaultProd
  );
  const rawSizes = Array.isArray(raw && raw.sizes)
    ? raw.sizes.map((s) => String(s || "").trim()).filter(Boolean)
    : defaultProd && Array.isArray(defaultProd.sizes)
      ? [...defaultProd.sizes]
      : [];

  return {
    id,
    name: String((raw && raw.name) || (defaultProd && defaultProd.name) || "Produk Koperasi").trim(),
    category: validCategory,
    price: Math.max(0, Number(raw && raw.price) || 0),
    unit,
    stock: Math.max(0, Math.floor(Number(raw && raw.stock) || 0)),
    sold: Math.max(0, Math.floor(Number(raw && raw.sold) || 0)),
    featured: Boolean(raw && raw.featured),
    shortDesc,
    description,
    specs,
    image: resolvedImage,
    sizes: rawSizes
  };
}

function serializeProducts(productsList) {
  return productsList.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    price: item.price,
    unit: item.unit,
    stock: item.stock,
    sold: item.sold || 0,
    featured: Boolean(item.featured),
    shortDesc: item.shortDesc,
    description: item.description,
    specs: item.specs,
    image: item.image,
    sizes: Array.isArray(item.sizes) ? item.sizes : []
  }));
}

function scoreProductIntegrity(item) {
  if (!item) return -1;
  let score = 0;
  const master = DEFAULT_PRODUCTS.find((d) => d.id === item.id) || null;
  if (isValidCategory(item.category)) score += 5;
  if (isValidProductImage(item.image) && !isCorruptedFallbackImage(item.image, item.id)) {
    score += 5;
  }
  if (master) {
    if (item.category === master.category) score += 6;
    if (item.image === master.image || isUploadedPhotoDataUrl(item.image)) score += 6;
    if (Array.isArray(master.sizes) && master.sizes.length > 0 && Array.isArray(item.sizes) && item.sizes.length > 0) {
      score += 3;
    }
  }
  return score;
}

/* Deduplikasi deterministik berdasarkan kunci unik SKU (id) dan nama produk (case-insensitive) */
function deduplicateProducts(list) {
  if (!Array.isArray(list)) return [];
  const unique = [];
  const indexById = new Map();
  const indexByName = new Map();

  list.forEach((entry) => {
    if (!entry || typeof entry !== "object") return;
    const item = hydrateProduct(entry);
    const idKey = String(item.id || "").trim().toUpperCase();
    const nameKey = String(item.name || "").trim().toLowerCase();
    if (!idKey || !nameKey) return;

    const existingIdIdx = indexById.has(idKey) ? indexById.get(idKey) : -1;
    const existingNameIdx = indexByName.has(nameKey) ? indexByName.get(nameKey) : -1;
    const conflictIdx = existingIdIdx !== -1 ? existingIdIdx : existingNameIdx;

    if (conflictIdx === -1) {
      const nextIdx = unique.length;
      unique.push(item);
      indexById.set(idKey, nextIdx);
      indexByName.set(nameKey, nextIdx);
      return;
    }

    const currentBest = unique[conflictIdx];
    if (scoreProductIntegrity(item) > scoreProductIntegrity(currentBest)) {
      const oldIdKey = String(currentBest.id || "").trim().toUpperCase();
      const oldNameKey = String(currentBest.name || "").trim().toLowerCase();
      if (indexById.get(oldIdKey) === conflictIdx) indexById.delete(oldIdKey);
      if (indexByName.get(oldNameKey) === conflictIdx) indexByName.delete(oldNameKey);
      unique[conflictIdx] = item;
      indexById.set(idKey, conflictIdx);
      indexByName.set(nameKey, conflictIdx);
    }
  });

  return unique;
}

function getStoredCatalogSchemaVersion() {
  try {
    return Number(localStorage.getItem(STORAGE_CATALOG_VERSION_KEY) || 0) || 0;
  } catch (error) {
    return 0;
  }
}

function setStoredCatalogSchemaVersion(version) {
  try {
    localStorage.setItem(STORAGE_CATALOG_VERSION_KEY, String(version));
  } catch (error) {
    // Abaikan jika penyimpanan lokal dibatasi
  }
}

function getProductIdNumericOrder(id) {
  const match = String(id || "").match(/PRD-(\d+)/i);
  return match ? parseInt(match[1], 10) : 9999;
}

/* Migrasi & rekonsiliasi non-destruktif berbasis CATALOG_SCHEMA_VERSION */
function migrateProductsList(rawList, storedVersion = getStoredCatalogSchemaVersion()) {
  let dirty = false;
  const needsSchemaUpgrade = storedVersion < CATALOG_SCHEMA_VERSION;
  const masterById = new Map(DEFAULT_PRODUCTS.map((d) => [d.id, d]));
  const masterByName = new Map(
    DEFAULT_PRODUCTS.map((d) => [String(d.name || "").trim().toLowerCase(), d])
  );

  const customItemsToRelocate = [];
  const reconciled = [];

  (Array.isArray(rawList) ? rawList : []).forEach((raw) => {
    if (!raw || typeof raw !== "object") {
      dirty = true;
      return;
    }

    const rawId = String(raw.id || "").trim();
    const rawNameLower = String(raw.name || "").trim().toLowerCase();
    const rawCat = String(raw.category || "").trim();
    const rawImg = String(raw.image || raw.localImage || "").trim();

    let master = masterById.get(rawId) || null;
    if (!master && masterByName.has(rawNameLower)) {
      master = masterByName.get(rawNameLower);
    }

    // Hanya saat upgrade skema: jika ID baru (PRD-11..PRD-16) sempat terpakai produk kustom Admin
    // dengan nama berbeda, relokasi produk kustom tersebut ke PRD-17+ agar tidak tertimpa master.
    const masterNumericId = getProductIdNumericOrder(rawId);
    if (
      needsSchemaUpgrade &&
      masterById.has(rawId) &&
      masterNumericId >= 11 &&
      rawNameLower &&
      rawNameLower !== String(masterById.get(rawId).name || "").trim().toLowerCase() &&
      !masterByName.has(rawNameLower)
    ) {
      customItemsToRelocate.push(hydrateProduct(raw));
      dirty = true;
      return;
    }

    if (master) {
      const isUploadedCustom = isUploadedPhotoDataUrl(rawImg);
      const categoryInvalid = !isValidCategory(rawCat);
      const categoryCorruptedToDefault =
        master.category !== PRODUCT_CATEGORIES[0] && rawCat === PRODUCT_CATEGORIES[0];
      const categoryMismatchOnUpgrade =
        needsSchemaUpgrade && rawCat !== master.category;

      const imageInvalid = !isValidProductImage(rawImg);
      const imageCorruptedToBook = isCorruptedFallbackImage(rawImg, master.id);
      const imageMismatchOnUpgrade =
        needsSchemaUpgrade && !isUploadedCustom && rawImg !== master.image;

      const masterHasSizes = Array.isArray(master.sizes) && master.sizes.length > 0;
      const missingSizes =
        masterHasSizes && (!Array.isArray(raw.sizes) || raw.sizes.length === 0);

      const legacySpecs =
        Array.isArray(raw.specs) &&
        raw.specs.some((s) => /\(sim|\bBEKAL\b/i.test(String(s.value || "")));

      const needsIdFix = rawId !== master.id;
      const needsRepair =
        needsIdFix ||
        categoryInvalid ||
        categoryCorruptedToDefault ||
        categoryMismatchOnUpgrade ||
        imageInvalid ||
        imageCorruptedToBook ||
        imageMismatchOnUpgrade ||
        missingSizes ||
        legacySpecs;

      if (needsRepair) {
        dirty = true;
        const repairedCategory =
          categoryInvalid || categoryCorruptedToDefault || categoryMismatchOnUpgrade
            ? master.category
            : rawCat;
        const repairedImage =
          imageInvalid || imageCorruptedToBook || imageMismatchOnUpgrade
            ? master.image
            : rawImg;
        const repairedSizes = masterHasSizes
          ? Array.isArray(raw.sizes) && raw.sizes.length > 0
            ? raw.sizes
            : [...master.sizes]
          : Array.isArray(raw.sizes)
            ? raw.sizes
            : [];

        reconciled.push(
          hydrateProduct({
            ...master,
            ...raw,
            id: master.id,
            category: repairedCategory,
            image: repairedImage,
            sizes: repairedSizes,
            unit: String(raw.unit || master.unit).trim() || master.unit,
            stock: raw.stock !== undefined ? raw.stock : master.stock,
            sold: raw.sold !== undefined ? raw.sold : master.sold,
            specs: legacySpecs || !Array.isArray(raw.specs) || raw.specs.length === 0
              ? master.specs
              : raw.specs
          })
        );
        return;
      }

      reconciled.push(hydrateProduct(raw));
      return;
    }

    // Produk kustom buatan Admin (PRD-17 ke atas): pertahankan penuh tanpa silent fallback merusak
    const customSpecsNeedBrandUpdate =
      Array.isArray(raw.specs) &&
      raw.specs.some((s) => /Katalog Koperasi BEKAL/i.test(String(s.value || "")));
    const cleanedCustomRaw = customSpecsNeedBrandUpdate
      ? {
          ...raw,
          specs: raw.specs.map((s) => ({
            ...s,
            value: String(s.value || "").replace(/Katalog Koperasi BEKAL/gi, "Katalog Koperasi SKOOP")
          }))
        }
      : raw;
    const hydratedCustom = hydrateProduct(cleanedCustomRaw);
    if (!isValidProductImage(rawImg) || !isValidCategory(rawCat) || customSpecsNeedBrandUpdate) {
      dirty = true;
    }
    reconciled.push(hydratedCustom);
  });

  // Relokasi produk kustom yang sempat memakai ID bentrok dengan master ke PRD-17+
  customItemsToRelocate.forEach((customItem) => {
    const nextId = generateNextProductId([...reconciled, ...DEFAULT_PRODUCTS]);
    reconciled.push(hydrateProduct({ ...customItem, id: nextId }));
    dirty = true;
  });

  // Tambahkan produk master (PRD-01 s.d. PRD-16) yang belum ada saat migrasi skema
  if (needsSchemaUpgrade || reconciled.length === 0) {
    DEFAULT_PRODUCTS.forEach((master) => {
      const existsById = reconciled.some((p) => p.id === master.id);
      const existsByName = reconciled.some(
        (p) =>
          String(p.name || "").trim().toLowerCase() ===
          String(master.name || "").trim().toLowerCase()
      );
      if (!existsById && !existsByName) {
        reconciled.push(hydrateProduct(master));
        dirty = true;
      }
    });
  }

  // Deduplikasi deterministik agar tidak pernah ada SKU atau nama produk ganda
  const deduped = deduplicateProducts(reconciled);
  if (deduped.length !== reconciled.length) {
    dirty = true;
  }

  // Urutkan rapi PRD-01..PRD-16 diikuti produk kustom saat upgrade skema
  if (needsSchemaUpgrade) {
    deduped.sort((a, b) => getProductIdNumericOrder(a.id) - getProductIdNumericOrder(b.id));
    dirty = true;
  }

  return { products: deduped, migrated: dirty || needsSchemaUpgrade };
}

function initProducts() {
  try {
    migrateLegacyStorageKey(STORAGE_PRODUCTS_KEY, LEGACY_STORAGE_PRODUCTS_KEY, localStorage);
    migrateLegacyStorageKey(STORAGE_CATALOG_VERSION_KEY, LEGACY_STORAGE_CATALOG_VERSION_KEY, localStorage);
    const raw = localStorage.getItem(STORAGE_PRODUCTS_KEY);
    const storedVersion = getStoredCatalogSchemaVersion();

    if (!raw) {
      const defaults = deduplicateProducts(DEFAULT_PRODUCTS.map(hydrateProduct));
      saveStoredProducts(defaults);
      setStoredCatalogSchemaVersion(CATALOG_SCHEMA_VERSION);
      return defaults;
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      const defaults = deduplicateProducts(DEFAULT_PRODUCTS.map(hydrateProduct));
      saveStoredProducts(defaults);
      setStoredCatalogSchemaVersion(CATALOG_SCHEMA_VERSION);
      return defaults;
    }

    const { products, migrated } = migrateProductsList(parsed, storedVersion);
    if (migrated || storedVersion < CATALOG_SCHEMA_VERSION) {
      saveStoredProducts(products);
      setStoredCatalogSchemaVersion(CATALOG_SCHEMA_VERSION);
    }
    return products;
  } catch (error) {
    return deduplicateProducts(DEFAULT_PRODUCTS.map(hydrateProduct));
  }
}

function loadStoredProducts() {
  return initProducts();
}

function saveStoredProducts(productsList) {
  try {
    const cleanList = deduplicateProducts(productsList);
    localStorage.setItem(
      STORAGE_PRODUCTS_KEY,
      JSON.stringify(serializeProducts(cleanList))
    );
    return true;
  } catch (error) {
    return false;
  }
}

function resetStoredProductsToDefault() {
  const defaults = deduplicateProducts(DEFAULT_PRODUCTS.map(hydrateProduct));
  saveStoredProducts(defaults);
  setStoredCatalogSchemaVersion(CATALOG_SCHEMA_VERSION);
  return defaults;
}

function generateNextProductId(productsList) {
  const maxNum = productsList.reduce((max, item) => {
    const match = String(item.id || "").match(/PRD-(\d+)/i);
    if (!match) return max;
    const num = parseInt(match[1], 10);
    return Number.isNaN(num) ? max : Math.max(max, num);
  }, 0);
  return `PRD-${String(maxNum + 1).padStart(2, "0")}`;
}

let PRODUCTS = initProducts();

function getProductById(productId) {
  return PRODUCTS.find((item) => item.id === productId) || null;
}
