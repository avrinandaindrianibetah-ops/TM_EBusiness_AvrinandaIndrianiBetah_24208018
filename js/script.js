/* ==========================================================================
   SKOOP — E-Koperasi SMA Negeri 1 Siau Barat
   File: js/script.js
   Deskripsi: Unified Login dengan deteksi peran otomatis (pembeli vs admin),
              Route Guard ketat, registrasi siswa, Marketplace Pembeli,
              Metode Pembayaran, dan Seller Centre Admin tersinkronisasi.
   ========================================================================== */

const STORAGE_USERS_KEY = "skoop_users_v1";
const STORAGE_CART_KEY = "skoop_cart_v1";
const STORAGE_ORDERS_KEY = "skoop_orders_v1";
const SESSION_AUTH_KEY = "skoop_session_v1";

const LEGACY_STORAGE_USERS_KEY = "bekal_users_v1";
const LEGACY_STORAGE_CART_KEY = "bekal_cart_v1";
const LEGACY_STORAGE_ORDERS_KEY = "bekal_orders_v1";
const LEGACY_SESSION_AUTH_KEY = "bekal_session_v1";

function migrateAllLegacyAppStorage() {
  if (typeof migrateLegacyStorageKey !== "function") return;
  migrateLegacyStorageKey(STORAGE_USERS_KEY, LEGACY_STORAGE_USERS_KEY, localStorage);
  migrateLegacyStorageKey(STORAGE_CART_KEY, LEGACY_STORAGE_CART_KEY, localStorage);
  migrateLegacyStorageKey(STORAGE_ORDERS_KEY, LEGACY_STORAGE_ORDERS_KEY, localStorage);
  migrateLegacyStorageKey(SESSION_AUTH_KEY, LEGACY_SESSION_AUTH_KEY, sessionStorage);
}

const DEFAULT_ADMIN_PROFILE = {
  name: "Rina Salindeho",
  jabatan: "Admin Koperasi",
  namaToko: "Koperasi SMA Negeri 1 Siau Barat",
  jamOperasional: "Senin–Jumat, 07.30–13.00 WITA"
};

const SEED_ACCOUNTS = [
  {
    email: "siswa@sman1siaubarat.sch.id",
    password: "siswa123",
    role: "pembeli",
    name: "Nadia Pratama",
    kelas: "XI-1",
    telepon: "0812-3456-7890"
  },
  {
    email: "admin@sman1siaubarat.sch.id",
    password: "admin123",
    role: "admin",
    name: DEFAULT_ADMIN_PROFILE.name,
    kelas: "",
    jabatan: DEFAULT_ADMIN_PROFILE.jabatan,
    namaToko: DEFAULT_ADMIN_PROFILE.namaToko,
    jamOperasional: DEFAULT_ADMIN_PROFILE.jamOperasional
  }
];

const PAYMENT_METHODS = {
  tunai: {
    key: "tunai",
    label: "Tunai (Cash)",
    subtext: "Bayar langsung di koperasi saat pengambilan",
    info: "Pembayaran dilakukan secara tunai di kasir Koperasi SMA Negeri 1 Siau Barat sesuai jadwal pengambilan."
  },
  qris: {
    key: "qris",
    label: "QRIS",
    subtext: "Scan QR via semua e-wallet & mobile banking",
    info: "Kode QRIS SKOOP akan ditampilkan otomatis setelah Anda menekan tombol Buat Pesanan (Biaya admin Rp0)."
  },
  ewallet: {
    key: "ewallet",
    label: "E-Wallet",
    subtext: "DANA, GoPay, OVO, atau ShopeePay",
    subTitle: "Pilih Penyedia E-Wallet",
    options: [
      { id: "DANA", name: "DANA", number: "0812-4488-9012", accountName: "Koperasi SMA Negeri 1 Siau Barat" },
      { id: "GoPay", name: "GoPay", number: "0812-4488-9012", accountName: "Koperasi SMA Negeri 1 Siau Barat" },
      { id: "OVO", name: "OVO", number: "0812-4488-9012", accountName: "Koperasi SMA Negeri 1 Siau Barat" },
      { id: "ShopeePay", name: "ShopeePay", number: "0812-4488-9012", accountName: "Koperasi SMA Negeri 1 Siau Barat" }
    ]
  },
  transfer: {
    key: "transfer",
    label: "Transfer Bank",
    subtext: "BRI, BNI, atau Bank SulutGo",
    subTitle: "Pilih Bank Tujuan",
    options: [
      { id: "BRI", name: "BRI", number: "0054-01-028491-50-3", accountName: "Koperasi SMA Negeri 1 Siau Barat" },
      { id: "BNI", name: "BNI", number: "1482-9034-18", accountName: "Koperasi SMA Negeri 1 Siau Barat" },
      { id: "Bank SulutGo", name: "Bank SulutGo", number: "0110-2110-08429-6", accountName: "Koperasi SMA Negeri 1 Siau Barat" }
    ]
  }
};

/* Ikon SVG Stroke Minimalis (stroke-width: 1.75) */
const ICONS = {
  plus: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
  minus: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>`,
  check: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`,
  copy: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
  trash: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>`,
  edit: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/></svg>`,
  cart: `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
  receipt: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>`,
  arrowUpRight: `<svg class="icon icon-xs" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
  info: `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>`,
  alert: `<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>`,
  eye: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`,
  eyeOff: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/></svg>`,
  book: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`,
  pen: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>`,
  ruler: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/></svg>`,
  folder: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>`,
  award: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
  shirt: `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>`
};

const CATEGORY_ICONS = {
  "Buku & Kertas": ICONS.book,
  "Alat Tulis": ICONS.pen,
  "Perlengkapan Ujian": ICONS.ruler,
  "Penyimpanan": ICONS.folder,
  "Atribut Sekolah": ICONS.award,
  "Seragam & Olahraga": ICONS.shirt
};

const state = {
  session: null,
  users: [],
  cart: [],
  orders: [],
  // Navigasi Pembeli
  currentView: "login",
  selectedProductId: "PRD-01",
  selectedReceiptOrderNumber: null,
  navStack: [],
  selectedPaymentKey: "tunai",
  selectedPaymentSub: "",
  homeQuickCategory: "Semua",
  searchQuery: "",
  activeCategory: "Semua",
  sortBy: "relevant",
  historyStatusFilter: "Semua",
  // Navigasi Admin / Seller Centre
  adminTab: "overview",
  adminProductSearch: "",
  adminProductCategory: "Semua",
  adminOrderStatusFilter: "Semua",
  modalUploadedImage: "",
  pendingConfirmAction: null
};

/* ==========================================================================
   UTILITAS UMUM, STORAGE & FORMATTER
   ========================================================================== */
function formatRupiah(amount) {
  return "Rp" + Number(amount || 0).toLocaleString("id-ID");
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getInitials(name) {
  const parts = String(name || "S").trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

function getStatusKey(status) {
  if (status === "Diproses") return "diproses";
  if (status === "Siap Diambil") return "siap";
  if (status === "Selesai") return "selesai";
  return "menunggu";
}

function renderStatusBadgeHTML(status) {
  const safe = ORDER_STATUSES.includes(status) ? status : "Menunggu";
  return `
    <span class="status-badge status-${getStatusKey(safe)}">
      <span class="status-dot" aria-hidden="true"></span>
      <span>${escapeHtml(safe)}</span>
    </span>
  `;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
}

function buildSessionFromUser(user) {
  if (!user) return null;
  if (user.role === "admin") {
    return {
      role: "admin",
      email: user.email,
      name: user.name || DEFAULT_ADMIN_PROFILE.name,
      kelas: "",
      jabatan: user.jabatan || DEFAULT_ADMIN_PROFILE.jabatan,
      namaToko: user.namaToko || DEFAULT_ADMIN_PROFILE.namaToko,
      jamOperasional: user.jamOperasional || DEFAULT_ADMIN_PROFILE.jamOperasional
    };
  }
  return {
    role: "pembeli",
    email: user.email,
    name: user.name || "Siswa SKOOP",
    kelas: user.kelas || "XI-1",
    telepon: user.telepon || ""
  };
}

function loadUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    const rawList = Array.isArray(parsed) ? parsed : [];
    const validRaw = rawList.filter((u) => u && isValidEmail(u.email));
    let dirty = validRaw.length !== rawList.length;

    const list = validRaw.map((u) => {
      const next = { ...u };
      if (next.role === "admin") {
        const trimmedName = String(next.name || "").trim();
        if (!trimmedName || trimmedName.toLowerCase() === "pengurus koperasi") {
          next.name = DEFAULT_ADMIN_PROFILE.name;
          dirty = true;
        }
        if (!String(next.jabatan || "").trim()) {
          next.jabatan = DEFAULT_ADMIN_PROFILE.jabatan;
          dirty = true;
        }
        if (!String(next.namaToko || "").trim()) {
          next.namaToko = DEFAULT_ADMIN_PROFILE.namaToko;
          dirty = true;
        }
        if (!String(next.jamOperasional || "").trim()) {
          next.jamOperasional = DEFAULT_ADMIN_PROFILE.jamOperasional;
          dirty = true;
        }
      } else {
        if (next.telepon === undefined) {
          next.telepon =
            String(next.email || "").toLowerCase() === "siswa@sman1siaubarat.sch.id"
              ? "0812-3456-7890"
              : "";
          dirty = true;
        }
      }
      return next;
    });

    SEED_ACCOUNTS.forEach((seed) => {
      const exists = list.some(
        (u) => String(u.email || "").toLowerCase() === seed.email.toLowerCase()
      );
      if (!exists) {
        list.push({ ...seed });
        dirty = true;
      }
    });

    if (dirty || !raw) {
      localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(list));
    }
    return list;
  } catch (error) {
    return SEED_ACCOUNTS.map((s) => ({ ...s }));
  }
}

function syncSessionWithUsers() {
  if (!state.session) return;
  const targetEmail = String(state.session.email || "").toLowerCase();
  const found = state.users.find((u) => String(u.email || "").toLowerCase() === targetEmail);
  if (found) {
    saveSession(buildSessionFromUser(found));
  }
}

function saveUsers() {
  try {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(state.users));
  } catch (error) {
    // Abaikan jika penyimpanan lokal dibatasi
  }
}

function loadSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_AUTH_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || (parsed.role !== "pembeli" && parsed.role !== "admin")) return null;
    return parsed;
  } catch (error) {
    return null;
  }
}

function saveSession(sessionObj) {
  state.session = sessionObj;
  try {
    if (sessionObj) {
      sessionStorage.setItem(SESSION_AUTH_KEY, JSON.stringify(sessionObj));
    } else {
      sessionStorage.removeItem(SESSION_AUTH_KEY);
    }
  } catch (error) {
    // Abaikan jika sessionStorage dibatasi
  }
}

function formatPaymentLabel(order) {
  const method = order.paymentMethod || "Tunai (Cash)";
  const detail = String(order.paymentDetail || "").trim();
  return detail ? `${method} — ${detail}` : method;
}

function renderPaymentStatusBadgeHTML(paymentStatus) {
  const status = paymentStatus || "Bayar di Koperasi";
  const cls =
    status === "Lunas"
      ? "pay-badge pay-badge-lunas"
      : status === "Menunggu Pembayaran"
        ? "pay-badge pay-badge-pending"
        : "pay-badge pay-badge-cash";
  return `<span class="${cls}">${escapeHtml(status)}</span>`;
}

function createQrisSVG(seedText) {
  const size = 25;
  const mod = 8.4;
  const offset = 20;
  let hash = 2166136261;
  const src = String(seedText || "SKOOP-QRIS");
  for (let i = 0; i < src.length; i++) {
    hash ^= src.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  const nextBit = () => {
    hash ^= hash << 13;
    hash ^= hash >>> 17;
    hash ^= hash << 5;
    return ((hash >>> 0) % 100) < 48;
  };

  const isInFinder = (r, c) =>
    (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);
  const isInCenter = (r, c) => r >= 10 && r <= 14 && c >= 10 && c <= 14;
  const isInAlign = (r, c) => r >= 16 && r <= 20 && c >= 16 && c <= 20;

  let rects = "";

  const drawFinder = (r0, c0) => {
    const x = (offset + c0 * mod).toFixed(1);
    const y = (offset + r0 * mod).toFixed(1);
    const w7 = (7 * mod).toFixed(1);
    const x1 = (offset + (c0 + 1) * mod).toFixed(1);
    const y1 = (offset + (r0 + 1) * mod).toFixed(1);
    const w5 = (5 * mod).toFixed(1);
    const x2 = (offset + (c0 + 2) * mod).toFixed(1);
    const y2 = (offset + (r0 + 2) * mod).toFixed(1);
    const w3 = (3 * mod).toFixed(1);
    rects += `<rect x="${x}" y="${y}" width="${w7}" height="${w7}" rx="3" fill="#18181B"/>`;
    rects += `<rect x="${x1}" y="${y1}" width="${w5}" height="${w5}" rx="1.5" fill="#FFFFFF"/>`;
    rects += `<rect x="${x2}" y="${y2}" width="${w3}" height="${w3}" rx="1" fill="#18181B"/>`;
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment pattern
  const ax = (offset + 16 * mod).toFixed(1);
  const ay = (offset + 16 * mod).toFixed(1);
  rects += `<rect x="${ax}" y="${ay}" width="${(5 * mod).toFixed(1)}" height="${(5 * mod).toFixed(1)}" rx="1.5" fill="#18181B"/>`;
  rects += `<rect x="${(offset + 17 * mod).toFixed(1)}" y="${(offset + 17 * mod).toFixed(1)}" width="${(3 * mod).toFixed(1)}" height="${(3 * mod).toFixed(1)}" rx="1" fill="#FFFFFF"/>`;
  rects += `<rect x="${(offset + 18 * mod).toFixed(1)}" y="${(offset + 18 * mod).toFixed(1)}" width="${mod.toFixed(1)}" height="${mod.toFixed(1)}" fill="#18181B"/>`;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (isInFinder(r, c) || isInCenter(r, c) || isInAlign(r, c)) continue;
      let filled = false;
      if (r === 6 || c === 6) {
        filled = (r + c) % 2 === 0;
      } else {
        filled = nextBit();
      }
      if (filled) {
        const x = (offset + c * mod).toFixed(1);
        const y = (offset + r * mod).toFixed(1);
        rects += `<rect x="${x}" y="${y}" width="${(mod - 0.5).toFixed(1)}" height="${(mod - 0.5).toFixed(1)}" rx="1" fill="#18181B"/>`;
      }
    }
  }

  // Center SKOOP badge
  const cx = (offset + 10 * mod).toFixed(1);
  const cy = (offset + 10 * mod).toFixed(1);
  const cw = (5 * mod).toFixed(1);
  return `
    <svg viewBox="0 0 250 250" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Kode QRIS SKOOP ${escapeHtml(src)}">
      <rect width="250" height="250" fill="#FFFFFF"/>
      ${rects}
      <rect x="${cx}" y="${cy}" width="${cw}" height="${cw}" rx="7" fill="#FFFFFF" stroke="#E5E7EB" stroke-width="1.5"/>
      <rect x="${(offset + 10.6 * mod).toFixed(1)}" y="${(offset + 10.6 * mod).toFixed(1)}" width="${(3.8 * mod).toFixed(1)}" height="${(3.8 * mod).toFixed(1)}" rx="5" fill="#C4161C"/>
      <text x="125" y="130" text-anchor="middle" fill="#FFFFFF" font-family="Open Sans, Roboto, Arial, sans-serif" font-size="14" font-weight="800" font-style="italic">S</text>
    </svg>
  `;
}

function loadOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    let dirty = false;
    const migrated = parsed.map((o) => {
      const paymentKey = o.paymentKey || "tunai";
      const paymentMethod =
        o.paymentMethod ||
        (PAYMENT_METHODS[paymentKey] ? PAYMENT_METHODS[paymentKey].label : "Tunai (Cash)");
      const defaultPayStatus =
        paymentKey === "tunai" ? "Bayar di Koperasi" : "Menunggu Pembayaran";
      let status = ORDER_STATUSES.includes(o.status) ? o.status : "Menunggu";
      let paymentStatus = o.paymentStatus || defaultPayStatus;

      // Migrasi otomatis: pesanan sudah Lunas tetapi masih Menunggu -> naik ke Diproses
      if (paymentStatus === "Lunas" && status === "Menunggu") {
        status = "Diproses";
        dirty = true;
      }
      // Migrasi otomatis: pesanan sudah Selesai tetapi status pembayaran belum Lunas -> Lunas
      if (status === "Selesai" && paymentStatus !== "Lunas") {
        paymentStatus = "Lunas";
        dirty = true;
      }

      return {
        ...o,
        status,
        paymentKey,
        paymentMethod,
        paymentDetail: o.paymentDetail || "",
        paymentAccountNumber: o.paymentAccountNumber || "",
        paymentAccountName: o.paymentAccountName || "Koperasi SMA Negeri 1 Siau Barat",
        paymentStatus,
        hiddenByBuyer: Boolean(o.hiddenByBuyer)
      };
    });

    if (dirty) {
      localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(migrated));
    }
    return migrated;
  } catch (error) {
    return [];
  }
}

function saveOrders() {
  try {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(state.orders));
  } catch (error) {
    // Abaikan jika localStorage dibatasi
  }
  updateBuyerBadges();
}

function productHasSizes(product) {
  return Boolean(product && Array.isArray(product.sizes) && product.sizes.length > 0);
}

function normalizeSize(size) {
  return String(size || "").trim();
}

function renderSizeTagHTML(size) {
  const clean = normalizeSize(size);
  if (!clean) return "";
  return `<span class="size-tag">Ukuran ${escapeHtml(clean)}</span>`;
}

function getCartQtyForProduct(productId, cartList = state.cart) {
  return cartList.reduce(
    (sum, item) => (item.id === productId ? sum + (Number(item.qty) || 0) : sum),
    0
  );
}

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    const normalized = [];
    const usedPerProd = {};

    parsed.forEach((item) => {
      const prod = item && getProductById(item.id);
      if (!prod || prod.stock <= 0 || Number(item.qty) <= 0) return;
      const cleanSize = productHasSizes(prod) ? normalizeSize(item.size) : "";
      if (productHasSizes(prod) && !prod.sizes.includes(cleanSize)) return;

      const alreadyUsed = usedPerProd[prod.id] || 0;
      const remaining = prod.stock - alreadyUsed;
      if (remaining <= 0) return;

      const safeQty = Math.min(remaining, Math.max(1, parseInt(item.qty, 10) || 1));
      const existing = normalized.find(
        (c) => c.id === prod.id && normalizeSize(c.size) === cleanSize
      );
      if (existing) {
        existing.qty += safeQty;
      } else {
        normalized.push({ id: prod.id, size: cleanSize, qty: safeQty });
      }
      usedPerProd[prod.id] = alreadyUsed + safeQty;
    });

    return normalized;
  } catch (error) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
  } catch (error) {
    // Abaikan jika localStorage dibatasi
  }
  updateBuyerBadges();
}

function reconcileCartWithProducts() {
  const next = [];
  const usedPerProd = {};
  state.cart.forEach((item) => {
    const prod = getProductById(item.id);
    if (!prod || prod.stock <= 0) return;
    const cleanSize = productHasSizes(prod) ? normalizeSize(item.size) : "";
    if (productHasSizes(prod) && !prod.sizes.includes(cleanSize)) return;

    const alreadyUsed = usedPerProd[prod.id] || 0;
    const remaining = prod.stock - alreadyUsed;
    if (remaining <= 0) return;

    const safeQty = Math.min(remaining, Math.max(1, parseInt(item.qty, 10) || 1));
    const existing = next.find(
      (c) => c.id === prod.id && normalizeSize(c.size) === cleanSize
    );
    if (existing) {
      existing.qty += safeQty;
    } else {
      next.push({ id: prod.id, size: cleanSize, qty: safeQty });
    }
    usedPerProd[prod.id] = alreadyUsed + safeQty;
  });
  state.cart = next;
  saveCart();
}

function showToast(message, type = "success") {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  while (container.children.length >= 3) {
    container.firstElementChild.remove();
  }

  const iconSvg =
    type === "danger" ? ICONS.alert : type === "info" ? ICONS.info : ICONS.check;

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span class="toast-icon">${iconSvg}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2600);
}

/* ==========================================================================
   SISTEM MODAL TERPUSAT
   ========================================================================== */
function openModal(modalId) {
  const el = document.getElementById(modalId);
  if (!el) return;
  el.hidden = false;
  document.body.classList.add("modal-open");
}

function closeModal(modalId) {
  const el = document.getElementById(modalId);
  if (!el) return;
  el.hidden = true;
  const stillOpen = Array.from(document.querySelectorAll(".modal-backdrop")).some(
    (m) => !m.hidden
  );
  if (!stillOpen) {
    document.body.classList.remove("modal-open");
  }
  if (
    (modalId === "buyerProfileModal" || modalId === "adminProfileModal") &&
    window.location.hash === "#pengaturan" &&
    state.session
  ) {
    const restoreHash =
      state.session.role === "admin"
        ? state.adminTab === "overview"
          ? "#admin"
          : `#admin/${state.adminTab}`
        : state.currentView === "detail"
          ? `#detail/${state.selectedProductId}`
          : `#${state.currentView || "beranda"}`;
    window.location.hash = restoreHash;
  }
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach((m) => {
    m.hidden = true;
  });
  document.body.classList.remove("modal-open");
}

function openConfirmModal({ title, message, confirmLabel, onConfirm, variant = "danger" }) {
  document.getElementById("confirmModalTitle").textContent = title;
  document.getElementById("confirmModalMessage").textContent = message;
  const okBtn = document.getElementById("btnConfirmModalOk");
  okBtn.textContent = confirmLabel || "Ya, Lanjutkan";
  okBtn.className = variant === "primary" ? "btn btn-primary" : "btn btn-danger";
  state.pendingConfirmAction = onConfirm;
  openModal("confirmActionModal");
}

/* ==========================================================================
   UNIFIED LOGIN (DETEKSI PERAN OTOMATIS) & REGISTRASI AKUN SISWA
   ========================================================================== */
function setFieldInvalid(inputId, errId, customMsg = null) {
  const input = document.getElementById(inputId);
  const err = document.getElementById(errId);
  if (input) input.classList.add("is-invalid");
  if (err) {
    if (customMsg) err.textContent = customMsg;
    err.classList.add("visible");
  }
}

function clearFieldInvalid(inputId, errId) {
  const input = document.getElementById(inputId);
  const err = document.getElementById(errId);
  if (input) input.classList.remove("is-invalid");
  if (err) err.classList.remove("visible");
}

function clearUnifiedLoginErrors() {
  const alertEl = document.getElementById("unifiedLoginAlert");
  const regBanner = document.getElementById("loginRegSuccessBanner");
  if (alertEl) alertEl.hidden = true;
  if (regBanner) regBanner.hidden = true;
  clearFieldInvalid("loginEmail", "errLoginEmail");
  clearFieldInvalid("loginPassword", "errLoginPassword");
}

function clearRegisterErrors() {
  const alertEl = document.getElementById("registerAlert");
  if (alertEl) alertEl.hidden = true;
  clearFieldInvalid("regNama", "errRegNama");
  clearFieldInvalid("regKelas", "errRegKelas");
  clearFieldInvalid("regEmail", "errRegEmail");
  clearFieldInvalid("regPassword", "errRegPassword");
}

function handleUnifiedLoginSubmit(event) {
  event.preventDefault();
  clearUnifiedLoginErrors();

  const emailEl = document.getElementById("loginEmail");
  const passEl = document.getElementById("loginPassword");
  const email = String(emailEl.value || "").trim().toLowerCase();
  const password = String(passEl.value || "");

  let firstInvalid = null;
  if (!email) {
    setFieldInvalid("loginEmail", "errLoginEmail", "Email wajib diisi.");
    firstInvalid = firstInvalid || emailEl;
  } else if (!isValidEmail(email)) {
    setFieldInvalid("loginEmail", "errLoginEmail", "Masukkan alamat email yang valid.");
    firstInvalid = firstInvalid || emailEl;
  }
  if (!password) {
    setFieldInvalid("loginPassword", "errLoginPassword");
    firstInvalid = firstInvalid || passEl;
  }
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  // Deteksi peran otomatis berdasarkan email & password tersimpan
  const matched = state.users.find(
    (u) => String(u.email || "").toLowerCase() === email && u.password === password
  );

  if (!matched) {
    document.getElementById("unifiedLoginAlertText").textContent =
      "Email atau password tidak sesuai.";
    document.getElementById("unifiedLoginAlert").hidden = false;
    emailEl.classList.add("is-invalid");
    passEl.classList.add("is-invalid");
    passEl.focus();
    return;
  }

  saveSession(buildSessionFromUser(matched));
  state.navStack = [];

  event.target.reset();

  if (matched.role === "admin") {
    syncAdminProfileUI();
    showToast(`Selamat datang, ${state.session.name}.`, "success");
    navigateTo("admin");
  } else {
    syncBuyerProfileUI();
    showToast(`Selamat datang di SKOOP, ${state.session.name}!`, "success");
    navigateTo("beranda");
  }
}

function handleRegisterSubmit(event) {
  event.preventDefault();
  clearRegisterErrors();

  const namaEl = document.getElementById("regNama");
  const kelasEl = document.getElementById("regKelas");
  const emailEl = document.getElementById("regEmail");
  const passEl = document.getElementById("regPassword");

  const nama = String(namaEl.value || "").trim();
  const kelas = String(kelasEl.value || "").trim();
  const email = String(emailEl.value || "").trim().toLowerCase();
  const password = String(passEl.value || "");

  let firstInvalid = null;

  if (nama.length < 3) {
    setFieldInvalid("regNama", "errRegNama");
    firstInvalid = firstInvalid || namaEl;
  }
  if (!kelas) {
    setFieldInvalid("regKelas", "errRegKelas");
    firstInvalid = firstInvalid || kelasEl;
  }
  if (!email) {
    setFieldInvalid("regEmail", "errRegEmail", "Email wajib diisi.");
    firstInvalid = firstInvalid || emailEl;
  } else if (!isValidEmail(email)) {
    setFieldInvalid("regEmail", "errRegEmail", "Masukkan format email yang valid.");
    firstInvalid = firstInvalid || emailEl;
  } else if (
    state.users.some((u) => String(u.email || "").toLowerCase() === email)
  ) {
    setFieldInvalid("regEmail", "errRegEmail", "Email sudah terdaftar.");
    firstInvalid = firstInvalid || emailEl;
  }
  if (password.length < 6) {
    setFieldInvalid("regPassword", "errRegPassword");
    firstInvalid = firstInvalid || passEl;
  }

  if (firstInvalid) {
    document.getElementById("registerAlert").hidden = false;
    firstInvalid.focus();
    return;
  }

  const newBuyer = {
    email,
    password,
    role: "pembeli",
    name: nama,
    kelas,
    telepon: ""
  };

  state.users.push(newBuyer);
  saveUsers();
  event.target.reset();
  closeModal("registerModal");

  // Isi otomatis form Login agar langsung siap masuk
  clearUnifiedLoginErrors();
  document.getElementById("loginEmail").value = newBuyer.email;
  document.getElementById("loginPassword").value = newBuyer.password;
  document.getElementById("loginRegSuccessText").textContent =
    `Akun "${newBuyer.name}" (${newBuyer.kelas}) berhasil terdaftar. Klik Masuk untuk mulai berbelanja.`;
  document.getElementById("loginRegSuccessBanner").hidden = false;
  showToast("Akun siswa berhasil didaftarkan.", "success");
}

function handleLogout() {
  closeAllAccountDropdowns();
  closeAllModals();
  saveSession(null);
  state.searchQuery = "";
  state.activeCategory = "Semua";
  state.homeQuickCategory = "Semua";
  state.navStack = [];
  state.adminTab = "overview";
  const headerSearch = document.getElementById("headerSearchInput");
  if (headerSearch) headerSearch.value = "";
  const checkoutForm = document.getElementById("checkoutForm");
  if (checkoutForm) checkoutForm.reset();
  clearUnifiedLoginErrors();
  showToast("Anda telah keluar. Silakan masuk kembali untuk berganti peran.", "info");
  navigateTo("login");
}

/* ==========================================================================
   DROPDOWN AKUN HEADER & MODAL PROFIL (PEMBELI & ADMIN)
   ========================================================================== */
function closeAllAccountDropdowns() {
  document.querySelectorAll(".account-dropdown").forEach((dd) => {
    dd.hidden = true;
  });
  document.querySelectorAll("[data-toggle-dropdown]").forEach((btn) => {
    btn.setAttribute("aria-expanded", "false");
  });
}

function toggleAccountDropdown(dropdownId, triggerBtn) {
  const target = document.getElementById(dropdownId);
  if (!target) return;
  const willOpen = target.hidden;
  closeAllAccountDropdowns();
  if (willOpen) {
    target.hidden = false;
    if (triggerBtn) triggerBtn.setAttribute("aria-expanded", "true");
  }
}

function syncBuyerProfileUI() {
  if (!state.session || state.session.role !== "pembeli") return;
  const { name, kelas, email } = state.session;
  const initials = getInitials(name);

  const avatarEl = document.getElementById("headerProfileAvatar");
  const nameEl = document.getElementById("headerProfileName");
  const classEl = document.getElementById("headerProfileClass");
  const ddAvatar = document.getElementById("buyerDdAvatar");
  const ddName = document.getElementById("buyerDdName");
  const ddBadge = document.getElementById("buyerDdBadge");
  const ddEmail = document.getElementById("buyerDdEmail");

  if (avatarEl) avatarEl.textContent = initials;
  if (nameEl) nameEl.textContent = name;
  if (classEl) classEl.textContent = `Kelas ${kelas}`;
  if (ddAvatar) ddAvatar.textContent = initials;
  if (ddName) ddName.textContent = name;
  if (ddBadge) ddBadge.textContent = `Siswa • Kelas ${kelas}`;
  if (ddEmail) ddEmail.textContent = email || "";
}

function syncAdminProfileUI() {
  if (!state.session || state.session.role !== "admin") return;
  const { name, email } = state.session;
  const jabatan = state.session.jabatan || DEFAULT_ADMIN_PROFILE.jabatan;
  const initials = getInitials(name);

  const avatarEl = document.getElementById("sellerAdminAvatar");
  const nameEl = document.getElementById("sellerAdminName");
  const roleEl = document.getElementById("sellerAdminRole");
  const ddAvatar = document.getElementById("adminDdAvatar");
  const ddName = document.getElementById("adminDdName");
  const ddBadge = document.getElementById("adminDdBadge");
  const ddEmail = document.getElementById("adminDdEmail");

  if (avatarEl) avatarEl.textContent = initials;
  if (nameEl) nameEl.textContent = name;
  if (roleEl) roleEl.textContent = jabatan;
  if (ddAvatar) ddAvatar.textContent = initials;
  if (ddName) ddName.textContent = name;
  if (ddBadge) ddBadge.textContent = jabatan;
  if (ddEmail) ddEmail.textContent = email || "";
}

function updateBuyerProfileCardPreview() {
  const nameVal = String(document.getElementById("bpInputName").value || "").trim() || state.session?.name || "Siswa";
  const kelasVal = document.getElementById("bpInputKelas").value || state.session?.kelas || "XI-1";
  const avatarEl = document.getElementById("bpCardAvatar");
  const nameEl = document.getElementById("bpCardName");
  const badgeEl = document.getElementById("bpCardBadge");
  if (avatarEl) avatarEl.textContent = getInitials(nameVal);
  if (nameEl) nameEl.textContent = nameVal;
  if (badgeEl) badgeEl.textContent = `Pembeli • Kelas ${kelasVal}`;
}

function clearBuyerProfileErrors() {
  const alertEl = document.getElementById("buyerProfileAlert");
  if (alertEl) alertEl.hidden = true;
  clearFieldInvalid("bpInputName", "errBpName");
  clearFieldInvalid("bpInputKelas", "errBpKelas");
  clearFieldInvalid("bpInputPhone", "errBpPhone");
}

function openBuyerProfileModal() {
  if (!state.session || state.session.role !== "pembeli") return;
  closeAllAccountDropdowns();
  clearBuyerProfileErrors();

  document.getElementById("bpInputName").value = state.session.name || "";
  document.getElementById("bpInputKelas").value = state.session.kelas || "XI-1";
  document.getElementById("bpInputPhone").value = state.session.telepon || "";
  document.getElementById("bpInputEmail").value = state.session.email || "";
  document.getElementById("bpCardEmail").textContent = state.session.email || "";
  updateBuyerProfileCardPreview();

  openModal("buyerProfileModal");
}

function handleBuyerProfileSubmit(event) {
  event.preventDefault();
  if (!state.session || state.session.role !== "pembeli") return;
  clearBuyerProfileErrors();

  const nameEl = document.getElementById("bpInputName");
  const kelasEl = document.getElementById("bpInputKelas");
  const phoneEl = document.getElementById("bpInputPhone");

  const nextName = String(nameEl.value || "").trim();
  const nextKelas = String(kelasEl.value || "").trim();
  const nextPhone = String(phoneEl.value || "").trim();

  let firstInvalid = null;
  if (nextName.length < 3) {
    setFieldInvalid("bpInputName", "errBpName");
    firstInvalid = firstInvalid || nameEl;
  }
  if (!nextKelas) {
    setFieldInvalid("bpInputKelas", "errBpKelas");
    firstInvalid = firstInvalid || kelasEl;
  }
  if (nextPhone) {
    const digitsOnly = nextPhone.replace(/\D/g, "");
    if (digitsOnly.length < 8 || !/^[0-9+\-\s()]+$/.test(nextPhone)) {
      setFieldInvalid("bpInputPhone", "errBpPhone");
      firstInvalid = firstInvalid || phoneEl;
    }
  }

  if (firstInvalid) {
    document.getElementById("buyerProfileAlert").hidden = false;
    firstInvalid.focus();
    return;
  }

  const emailKey = String(state.session.email || "").toLowerCase();
  const idx = state.users.findIndex((u) => String(u.email || "").toLowerCase() === emailKey);
  if (idx !== -1) {
    state.users[idx] = {
      ...state.users[idx],
      name: nextName,
      kelas: nextKelas,
      telepon: nextPhone
    };
    saveUsers();
    saveSession(buildSessionFromUser(state.users[idx]));
  } else {
    saveSession({
      ...state.session,
      name: nextName,
      kelas: nextKelas,
      telepon: nextPhone
    });
  }

  syncBuyerProfileUI();

  // Perbarui nilai default formulir checkout secara langsung
  const checkoutNama = document.getElementById("inputNama");
  const checkoutKelas = document.getElementById("inputKelas");
  if (checkoutNama) checkoutNama.value = nextName;
  if (checkoutKelas) checkoutKelas.value = nextKelas;

  closeModal("buyerProfileModal");
  showToast("Profil berhasil diperbarui.", "success");
}

function updateAdminProfileCardPreview() {
  const nameVal = String(document.getElementById("apInputName").value || "").trim() || state.session?.name || DEFAULT_ADMIN_PROFILE.name;
  const jabatanVal = document.getElementById("apInputJabatan").value || DEFAULT_ADMIN_PROFILE.jabatan;
  const avatarEl = document.getElementById("apCardAvatar");
  const nameEl = document.getElementById("apCardName");
  const badgeEl = document.getElementById("apCardBadge");
  if (avatarEl) avatarEl.textContent = getInitials(nameVal);
  if (nameEl) nameEl.textContent = nameVal;
  if (badgeEl) badgeEl.textContent = jabatanVal;
}

function clearAdminProfileErrors() {
  const alertEl = document.getElementById("adminProfileAlert");
  if (alertEl) alertEl.hidden = true;
  clearFieldInvalid("apInputName", "errApName");
  clearFieldInvalid("apInputJabatan", "errApJabatan");
  clearFieldInvalid("apInputShopName", "errApShopName");
  clearFieldInvalid("apInputHours", "errApHours");
}

function openAdminProfileModal() {
  if (!state.session || state.session.role !== "admin") return;
  closeAllAccountDropdowns();
  clearAdminProfileErrors();

  const jabatanVal = state.session.jabatan || DEFAULT_ADMIN_PROFILE.jabatan;
  const validJabatan = ["Admin Koperasi", "Bendahara Koperasi", "Pengurus Koperasi"];

  document.getElementById("apInputName").value = state.session.name || DEFAULT_ADMIN_PROFILE.name;
  document.getElementById("apInputJabatan").value = validJabatan.includes(jabatanVal)
    ? jabatanVal
    : DEFAULT_ADMIN_PROFILE.jabatan;
  document.getElementById("apInputEmail").value = state.session.email || "";
  document.getElementById("apInputShopName").value =
    state.session.namaToko || DEFAULT_ADMIN_PROFILE.namaToko;
  document.getElementById("apInputHours").value =
    state.session.jamOperasional || DEFAULT_ADMIN_PROFILE.jamOperasional;
  document.getElementById("apCardEmail").textContent = state.session.email || "";
  updateAdminProfileCardPreview();

  openModal("adminProfileModal");
}

function handleAdminProfileSubmit(event) {
  event.preventDefault();
  if (!state.session || state.session.role !== "admin") return;
  clearAdminProfileErrors();

  const nameEl = document.getElementById("apInputName");
  const jabatanEl = document.getElementById("apInputJabatan");
  const shopEl = document.getElementById("apInputShopName");
  const hoursEl = document.getElementById("apInputHours");

  const nextName = String(nameEl.value || "").trim();
  const nextJabatan = String(jabatanEl.value || "").trim();
  const nextShop = String(shopEl.value || "").trim();
  const nextHours = String(hoursEl.value || "").trim();

  let firstInvalid = null;
  if (nextName.length < 3) {
    setFieldInvalid("apInputName", "errApName");
    firstInvalid = firstInvalid || nameEl;
  }
  if (!nextJabatan) {
    setFieldInvalid("apInputJabatan", "errApJabatan");
    firstInvalid = firstInvalid || jabatanEl;
  }
  if (nextShop.length < 3) {
    setFieldInvalid("apInputShopName", "errApShopName");
    firstInvalid = firstInvalid || shopEl;
  }
  if (nextHours.length < 3) {
    setFieldInvalid("apInputHours", "errApHours");
    firstInvalid = firstInvalid || hoursEl;
  }

  if (firstInvalid) {
    document.getElementById("adminProfileAlert").hidden = false;
    firstInvalid.focus();
    return;
  }

  const emailKey = String(state.session.email || "").toLowerCase();
  const idx = state.users.findIndex((u) => String(u.email || "").toLowerCase() === emailKey);
  if (idx !== -1) {
    state.users[idx] = {
      ...state.users[idx],
      name: nextName,
      jabatan: nextJabatan,
      namaToko: nextShop,
      jamOperasional: nextHours
    };
    saveUsers();
    saveSession(buildSessionFromUser(state.users[idx]));
  } else {
    saveSession({
      ...state.session,
      name: nextName,
      jabatan: nextJabatan,
      namaToko: nextShop,
      jamOperasional: nextHours
    });
  }

  syncAdminProfileUI();
  closeModal("adminProfileModal");
  showToast("Profil admin dan informasi koperasi berhasil disimpan.", "success");
}

/* ==========================================================================
   ROUTE GUARD KETAT & SPA ROUTER (HASH + BACK/FORWARD)
   ========================================================================== */

function getBuyerOrders() {
  if (!state.session || state.session.role !== "pembeli") return [];
  const currentEmail = String(state.session.email || "").toLowerCase();
  return state.orders.filter((o) => {
    if (o.hiddenByBuyer) return false;
    const owner = String(o.buyerEmail || o.buyerUsername || "").toLowerCase();
    return !owner || owner === currentEmail;
  });
}

function updateBuyerBadges() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const headerBadge = document.getElementById("headerCartBadge");
  const mobileBadge = document.getElementById("mobileCartBadge");
  const orderBadge = document.getElementById("headerOrderBadge");

  if (headerBadge) {
    headerBadge.textContent = totalQty;
    headerBadge.classList.toggle("is-zero", totalQty === 0);
  }
  if (mobileBadge) {
    mobileBadge.textContent = totalQty;
    mobileBadge.hidden = totalQty === 0;
  }

  const buyerOrderCount = getBuyerOrders().length;
  if (orderBadge) {
    orderBadge.textContent = buyerOrderCount;
    orderBadge.hidden = buyerOrderCount === 0;
  }
}

function goBack(fallbackView = "beranda") {
  if (!state.session) {
    navigateTo("login", null, true, true);
    return;
  }
  if (state.session.role === "admin") {
    closeAllModals();
    setAdminTab("overview");
    return;
  }

  while (state.navStack.length > 0) {
    const prev = state.navStack.pop();
    if (!prev || prev.view === "login" || prev.view === "admin") continue;
    if (prev.view === "pemesanan" && state.cart.length === 0) continue;
    const isSame =
      prev.view === state.currentView &&
      (prev.view !== "detail" || prev.param === state.selectedProductId);
    if (isSame) continue;
    navigateTo(prev.view, prev.param, true, true);
    return;
  }

  const safeFallback =
    fallbackView === "pemesanan" && state.cart.length === 0 ? "keranjang" : fallbackView;
  navigateTo(safeFallback || "beranda", null, true, true);
}

function navigateTo(viewName, param = null, updateHash = true, isBack = false) {
  closeAllAccountDropdowns();
  const loginView = document.getElementById("view-login");
  const buyerShell = document.getElementById("buyerAppShell");
  const adminShell = document.getElementById("adminAppShell");

  // ROUTE GUARD 1: Belum login -> wajib paksa tampilkan #login penuh
  if (!state.session) {
    state.currentView = "login";
    loginView.hidden = false;
    buyerShell.hidden = true;
    adminShell.hidden = true;
    document.title = "Masuk ke SKOOP — E-Koperasi SMA Negeri 1 Siau Barat";
    if (updateHash && window.location.hash !== "#login") {
      window.location.hash = "#login";
    }
    window.scrollTo({ top: 0 });
    return;
  }

  // ROUTE GUARD 2: Role admin -> hanya boleh di ekosistem #admin
  if (state.session.role === "admin") {
    state.currentView = "admin";
    if (param && ["overview", "products", "orders"].includes(param)) {
      state.adminTab = param;
    }
    loginView.hidden = true;
    buyerShell.hidden = true;
    adminShell.hidden = false;

    syncAdminProfileUI();

    renderAdminDashboard();
    document.title = "SKOOP Seller Centre — SMA Negeri 1 Siau Barat";

    if (updateHash) {
      const nextHash =
        state.adminTab === "overview" ? "#admin" : `#admin/${state.adminTab}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    }
    window.scrollTo({ top: 0 });
    return;
  }

  // ROUTE GUARD 3: Role pembeli -> blokir akses #admin & #login
  if (viewName === "admin") {
    showToast("Akses ditolak. Keluar dan masuk dengan akun Pengurus Koperasi untuk membuka dashboard.", "danger");
    viewName = "beranda";
  }

  const validBuyerViews = [
    "beranda",
    "katalog",
    "detail",
    "keranjang",
    "pemesanan",
    "konfirmasi",
    "riwayat"
  ];
  const targetView = validBuyerViews.includes(viewName) ? viewName : "beranda";
  const prevView = state.currentView;
  const prevProductId = state.selectedProductId;

  if (targetView === "detail" && param) {
    const found = getProductById(param);
    state.selectedProductId = found ? found.id : PRODUCTS[0]?.id || "PRD-01";
  }

  if (
    !isBack &&
    prevView &&
    validBuyerViews.includes(prevView) &&
    (prevView !== targetView || (prevView === "detail" && prevProductId !== state.selectedProductId))
  ) {
    const entry = { view: prevView, param: prevView === "detail" ? prevProductId : null };
    const last = state.navStack[state.navStack.length - 1];
    if (!last || last.view !== entry.view || last.param !== entry.param) {
      state.navStack.push(entry);
      if (state.navStack.length > 25) state.navStack.shift();
    }
  }

  state.currentView = targetView;
  loginView.hidden = true;
  adminShell.hidden = true;
  buyerShell.hidden = false;

  syncBuyerProfileUI();
  updateBuyerBadges();

  document.querySelectorAll(".buyer-view").forEach((sec) => {
    sec.hidden = sec.id !== `view-${targetView}`;
  });

  const activeKey =
    targetView === "detail"
      ? "katalog"
      : targetView === "konfirmasi"
        ? "riwayat"
        : targetView;

  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.classList.toggle("active", el.dataset.nav === activeKey);
  });
  document.querySelectorAll("[data-bnav]").forEach((el) => {
    el.classList.toggle("active", el.dataset.bnav === activeKey);
  });

  if (targetView === "beranda") {
    renderHomeView();
    document.title = "SKOOP — E-Koperasi SMA Negeri 1 Siau Barat";
  } else if (targetView === "katalog") {
    renderCatalog();
    document.title = "Katalog Produk — SKOOP SMA Negeri 1 Siau Barat";
  } else if (targetView === "detail") {
    renderDetailView(state.selectedProductId);
    const prod = getProductById(state.selectedProductId);
    document.title = prod
      ? `${prod.name} — SKOOP SMA Negeri 1 Siau Barat`
      : "Detail Produk — SKOOP SMA Negeri 1 Siau Barat";
  } else if (targetView === "keranjang") {
    renderCartView();
    document.title = "Keranjang Belanja — SKOOP SMA Negeri 1 Siau Barat";
  } else if (targetView === "pemesanan") {
    renderCheckoutView();
    document.title = "Checkout — SKOOP SMA Negeri 1 Siau Barat";
  } else if (targetView === "konfirmasi") {
    renderConfirmationView();
    document.title = "Struk Pesanan — SKOOP SMA Negeri 1 Siau Barat";
  } else if (targetView === "riwayat") {
    renderHistoryView();
    document.title = "Pesanan Saya — SKOOP SMA Negeri 1 Siau Barat";
  }

  if (updateHash) {
    const nextHash =
      targetView === "detail"
        ? `#detail/${state.selectedProductId}`
        : `#${targetView}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }

  window.scrollTo({ top: 0 });
}

function syncFromHash() {
  if (!state.session) {
    navigateTo("login", null, true);
    return;
  }

  const raw = window.location.hash.replace(/^#/, "").trim();
  if (state.session.role === "admin") {
    if (raw === "pengaturan") {
      navigateTo("admin", state.adminTab, false);
      openAdminProfileModal();
      return;
    }
    const tab = raw.startsWith("admin/") ? raw.split("/")[1] : state.adminTab;
    navigateTo("admin", tab, raw !== "admin" && !raw.startsWith("admin/"));
    return;
  }

  if (raw === "pengaturan") {
    navigateTo(state.currentView === "login" ? "beranda" : state.currentView, null, false);
    openBuyerProfileModal();
    return;
  }

  if (!raw || raw === "login") {
    navigateTo("beranda", null, true);
    return;
  }

  if (raw === "admin" || raw.startsWith("admin/")) {
    navigateTo("admin", null, true);
    return;
  }

  if (raw.startsWith("detail/")) {
    const prodId = raw.split("/")[1];
    navigateTo("detail", prodId, false);
    return;
  }

  navigateTo(raw, null, false);
}

/* ==========================================================================
   KARTU PRODUK MARKETPLACE
   ========================================================================== */
function createProductCardHTML(product) {
  const isOut = product.stock <= 0;
  const isLow = product.stock > 0 && product.stock < 10;
  const hasSizes = productHasSizes(product);
  const stockSpan = isOut
    ? `<span class="is-out">Stok Habis</span>`
    : isLow
      ? `<span class="is-low">Stok ${product.stock}</span>`
      : `Stok ${product.stock}`;
  const sizeHint = hasSizes
    ? `<span class="product-size-pill-hint">${escapeHtml(product.sizes[0])}–${escapeHtml(product.sizes[product.sizes.length - 1])}</span>`
    : "";

  return `
    <article class="product-card">
      <a href="#detail/${product.id}" class="product-thumb-link" data-detail="${product.id}" aria-label="Detail ${escapeHtml(product.name)}">
        <img src="${product.image}" alt="${escapeHtml(product.name)}" class="product-thumb-img" loading="lazy">
        ${isOut ? `<span class="stock-badge-out">Stok Habis</span>` : ""}
      </a>
      <div class="product-body">
        <div class="product-kicker">
          <span>${escapeHtml(product.category)}</span>
          ${sizeHint}
        </div>
        <h3 class="product-title">
          <button type="button" class="product-title-btn" data-detail="${product.id}">
            ${escapeHtml(product.name)}
          </button>
        </h3>
        <div class="product-price">${formatRupiah(product.price)}</div>
        <div class="product-meta-line">${stockSpan} &bull; Terjual ${product.sold || 0}</div>
        <button
          type="button"
          class="btn btn-outline-red btn-sm btn-block"
          data-add-cart="${product.id}"
          ${isOut ? "disabled" : ""}
        >
          ${isOut ? `<span>Stok Habis</span>` : `${ICONS.plus}<span>Keranjang</span>`}
        </button>
      </div>
    </article>
  `;
}

/* ==========================================================================
   LOGIKA KERANJANG PEMBELI
   ========================================================================== */
function getCartTotals() {
  let totalQty = 0;
  let totalPrice = 0;
  state.cart.forEach((item) => {
    const prod = getProductById(item.id);
    if (prod) {
      totalQty += item.qty;
      totalPrice += prod.price * item.qty;
    }
  });
  return { totalQty, totalPrice, uniqueCount: state.cart.length };
}

function addToCart(productId, quantity = 1, triggerBtn = null, size = "") {
  const product = getProductById(productId);
  if (!product) {
    showToast("Produk tidak ditemukan.", "danger");
    return false;
  }
  if (product.stock <= 0) {
    showToast("Stok produk ini sedang habis.", "danger");
    return false;
  }

  let chosenSize = "";
  if (productHasSizes(product)) {
    chosenSize = normalizeSize(size);
    if (!chosenSize && triggerBtn && triggerBtn.dataset.addCart) {
      showToast("Pilih ukuran terlebih dahulu pada halaman detail produk.", "info");
      navigateTo("detail", product.id);
      return false;
    }
    if (!chosenSize || !product.sizes.includes(chosenSize)) {
      showToast("Silakan pilih ukuran terlebih dahulu.", "danger");
      return false;
    }
  }

  const qtyToAdd = Math.max(1, parseInt(quantity, 10) || 1);
  const totalInCart = getCartQtyForProduct(product.id);
  const remaining = product.stock - totalInCart;

  if (remaining <= 0) {
    showToast(`Batas stok (${product.stock} ${product.unit}) tercapai.`, "danger");
    return false;
  }

  const allowedAdd = Math.min(remaining, qtyToAdd);
  const existing = state.cart.find(
    (item) => item.id === productId && normalizeSize(item.size) === chosenSize
  );

  if (existing) {
    existing.qty += allowedAdd;
  } else {
    state.cart.push({ id: product.id, size: chosenSize, qty: allowedAdd });
  }

  saveCart();
  const sizeLabel = chosenSize ? ` (Ukuran ${chosenSize})` : "";
  showToast(`${product.name}${sizeLabel} ditambahkan ke keranjang.`, "success");

  if (triggerBtn && triggerBtn.dataset.addCart) {
    const orig = triggerBtn.innerHTML;
    triggerBtn.classList.add("btn-added");
    triggerBtn.innerHTML = `${ICONS.check}<span>Ditambahkan</span>`;
    triggerBtn.disabled = true;
    setTimeout(() => {
      if (triggerBtn.isConnected) {
        triggerBtn.classList.remove("btn-added");
        triggerBtn.innerHTML = orig;
        triggerBtn.disabled = false;
      }
    }, 800);
  }
  return true;
}

function updateCartQuantity(productId, delta, size = "") {
  const cleanSize = normalizeSize(size);
  const idx = state.cart.findIndex(
    (i) => i.id === productId && normalizeSize(i.size) === cleanSize
  );
  if (idx === -1) return;
  const prod = getProductById(productId);
  const maxStock = prod ? prod.stock : 0;
  const nextQty = state.cart[idx].qty + delta;

  if (nextQty <= 0) {
    removeFromCart(productId, cleanSize);
    return;
  }
  if (delta > 0 && getCartQtyForProduct(productId) + delta > maxStock) {
    showToast(`Maksimal stok tersedia adalah ${maxStock}.`, "danger");
    return;
  }

  state.cart[idx].qty = nextQty;
  saveCart();
  renderCartView();
}

function removeFromCart(productId, size = "") {
  const cleanSize = normalizeSize(size);
  const prod = getProductById(productId);
  state.cart = state.cart.filter(
    (i) => !(i.id === productId && normalizeSize(i.size) === cleanSize)
  );
  saveCart();
  renderCartView();
  if (prod) {
    const sizeLabel = cleanSize ? ` (Ukuran ${cleanSize})` : "";
    showToast(`${prod.name}${sizeLabel} dihapus dari keranjang.`, "info");
  }
}

function clearCart() {
  if (state.cart.length === 0) return;
  state.cart = [];
  saveCart();
  renderCartView();
  showToast("Keranjang belanja telah dikosongkan.", "info");
}

/* ==========================================================================
   RENDER TAMPILAN PEMBELI
   ========================================================================== */
function renderHomeView() {
  const uniqueProducts = deduplicateProducts(PRODUCTS);
  const bannerSku = document.getElementById("bannerSkuCount");
  if (bannerSku) bannerSku.textContent = `${uniqueProducts.length} Produk`;

  const catGrid = document.getElementById("homeCategoryGrid");
  if (catGrid) {
    catGrid.innerHTML = CATEGORY_META.map((cat) => {
      const count = uniqueProducts.filter((p) => p.category === cat.name).length;
      const icon = CATEGORY_ICONS[cat.name] || ICONS.folder;
      return `
        <button type="button" class="mp-cat-tile" data-open-category="${escapeHtml(cat.name)}">
          <span class="mp-cat-icon" aria-hidden="true">${icon}</span>
          <div>
            <div class="mp-cat-name">${escapeHtml(cat.name)}</div>
            <div class="mp-cat-meta tabular">${count} produk · ${escapeHtml(cat.caption)}</div>
          </div>
        </button>
      `;
    }).join("");
  }

  const homeTabs = ["Semua", "Terlaris", ...PRODUCT_CATEGORIES];
  if (!homeTabs.includes(state.homeQuickCategory)) {
    state.homeQuickCategory = "Semua";
  }

  const quickTabs = document.getElementById("homeQuickFilterTabs");
  if (quickTabs) {
    quickTabs.innerHTML = homeTabs
      .map((tab) => {
        const active = state.homeQuickCategory === tab ? "active" : "";
        return `<button type="button" class="filter-chip ${active}" data-home-cat="${escapeHtml(tab)}">${escapeHtml(tab)}</button>`;
      })
      .join("");
  }

  const allGrid = document.getElementById("homeAllProductsGrid");
  if (allGrid) {
    let items;
    if (state.homeQuickCategory === "Semua") {
      items = uniqueProducts;
    } else if (state.homeQuickCategory === "Terlaris") {
      items = [...uniqueProducts]
        .sort((a, b) => (b.sold || 0) - (a.sold || 0))
        .slice(0, 8);
    } else {
      items = uniqueProducts.filter((p) => p.category === state.homeQuickCategory);
    }
    allGrid.innerHTML = items.map(createProductCardHTML).join("");
  }
}

function renderCatalog() {
  const filterGroup = document.getElementById("categoryFilterGroup");
  const grid = document.getElementById("catalogProductsGrid");
  const meta = document.getElementById("catalogMeta");
  const emptyState = document.getElementById("catalogEmptyState");
  const queryBanner = document.getElementById("activeQueryBanner");
  const queryLabel = document.getElementById("activeQueryLabel");
  const sortSelect = document.getElementById("sortSelect");

  if (!grid || !meta || !emptyState) return;

  if (sortSelect && sortSelect.value !== state.sortBy) {
    sortSelect.value = state.sortBy;
  }

  const uniqueProducts = deduplicateProducts(PRODUCTS);
  if (filterGroup) {
    filterGroup.innerHTML = ["Semua", ...PRODUCT_CATEGORIES].map((cat) => {
      const count =
        cat === "Semua"
          ? uniqueProducts.length
          : uniqueProducts.filter((p) => p.category === cat).length;
      const active = state.activeCategory === cat ? "active" : "";
      return `
        <button type="button" class="filter-chip ${active}" data-category="${escapeHtml(cat)}">
          <span>${escapeHtml(cat)}</span>
          <span class="filter-chip-count">(${count})</span>
        </button>
      `;
    }).join("");
  }

  const query = state.searchQuery.trim();
  const queryLower = query.toLowerCase();

  if (queryBanner && queryLabel) {
    queryBanner.hidden = query.length === 0;
    queryLabel.textContent = `"${query}"`;
  }

  let filtered = uniqueProducts.filter((prod) => {
    const matchCat =
      state.activeCategory === "Semua" || prod.category === state.activeCategory;
    const matchQ =
      !queryLower ||
      prod.name.toLowerCase().includes(queryLower) ||
      prod.category.toLowerCase().includes(queryLower) ||
      prod.id.toLowerCase().includes(queryLower) ||
      prod.shortDesc.toLowerCase().includes(queryLower);
    return matchCat && matchQ;
  });

  filtered = [...filtered];
  if (state.sortBy === "relevant") {
    filtered.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  } else if (state.sortBy === "popular") {
    filtered.sort((a, b) => (b.sold || 0) - (a.sold || 0));
  } else if (state.sortBy === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  meta.textContent = `Menampilkan ${filtered.length} dari ${uniqueProducts.length} produk`;

  if (filtered.length === 0) {
    grid.innerHTML = "";
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    grid.innerHTML = filtered.map(createProductCardHTML).join("");
  }
}

function renderDetailView(productId) {
  const product = getProductById(productId) || PRODUCTS[0];
  const detailContent = document.getElementById("detailContent");
  const relatedGrid = document.getElementById("relatedProductsGrid");
  if (!product || !detailContent) return;

  state.selectedProductId = product.id;

  const bcCat = document.getElementById("detailBreadcrumbCategory");
  const bcName = document.getElementById("detailBreadcrumbName");
  if (bcCat) {
    bcCat.textContent = product.category;
    bcCat.dataset.openCategory = product.category;
  }
  if (bcName) bcName.textContent = product.name;

  const isOut = product.stock <= 0;
  const hasSizes = productHasSizes(product);
  const specsHTML = product.specs
    .map(
      (s) => `
      <li class="spec-row">
        <span class="spec-label">${escapeHtml(s.label)}</span>
        <span class="spec-val">${escapeHtml(s.value)}</span>
      </li>
    `
    )
    .join("");

  const sizeSelectorHTML = hasSizes
    ? `
      <div class="detail-size-box" id="detailSizeBox">
        <div class="detail-size-head">
          <span class="detail-size-label">Pilih Ukuran <span class="req">*</span></span>
          <span class="detail-size-picked" id="detailSelectedSizeText">Belum dipilih</span>
        </div>
        <div class="size-options" id="detailSizeOptions" role="group" aria-label="Pilihan ukuran">
          ${product.sizes
            .map(
              (sz) => `
            <button
              type="button"
              class="size-pill"
              data-size-option="${escapeHtml(sz)}"
              aria-pressed="false"
              ${isOut ? "disabled" : ""}
            >${escapeHtml(sz)}</button>
          `
            )
            .join("")}
        </div>
        <div class="detail-size-error" id="detailSizeError" role="alert">
          Silakan pilih ukuran terlebih dahulu sebelum menambahkan ke keranjang.
        </div>
      </div>
    `
    : "";

  detailContent.innerHTML = `
    <div class="detail-card">
      <div>
        <div class="detail-media-box">
          <img src="${product.image}" alt="${escapeHtml(product.name)}">
        </div>
      </div>

      <div>
        <div class="detail-cat-row">
          <span style="font-size: 12.5px; color: var(--ink-muted); font-weight: 600;">${escapeHtml(product.category)}</span>
        </div>

        <h1 class="detail-title">${escapeHtml(product.name)}</h1>

        <div class="detail-stats-row">
          <span>Terjual <strong>${product.sold || 0}</strong></span>
          <span>&bull;</span>
          <span style="color: ${isOut ? "var(--danger)" : product.stock < 10 ? "var(--warning)" : "var(--success)"}; font-weight: 600;">
            ${isOut ? "Stok Habis" : `Stok tersedia: ${product.stock} ${escapeHtml(product.unit)}`}
          </span>
        </div>

        <div class="detail-price-box">
          <div>
            <span class="detail-price">${formatRupiah(product.price)}</span>
            <span class="detail-price-unit">/ ${escapeHtml(product.unit)}</span>
          </div>
          <span style="font-size: 12px; color: var(--ink-muted);">Harga koperasi</span>
        </div>

        <p class="detail-desc">${escapeHtml(product.description)}</p>

        <ul class="spec-list">${specsHTML}</ul>

        ${sizeSelectorHTML}

        <div class="detail-buy-box">
          <div class="detail-qty-line">
            <label for="detailQtyInput" style="font-size: 13px; font-weight: 600;">Atur Jumlah</label>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" id="detailQtyMinus" aria-label="Kurangi" ${isOut ? "disabled" : ""}>${ICONS.minus}</button>
              <input type="number" id="detailQtyInput" class="qty-input" value="${isOut ? 0 : 1}" min="${isOut ? 0 : 1}" max="${product.stock}" ${isOut ? "disabled" : ""}>
              <button type="button" class="qty-btn" id="detailQtyPlus" aria-label="Tambah" ${isOut ? "disabled" : ""}>${ICONS.plus}</button>
            </div>
            <div style="font-size: 13px; color: var(--ink-muted);">
              Subtotal: <strong class="price-val" style="color: var(--ink);" id="detailLiveSubtotal">${formatRupiah(isOut ? 0 : product.price)}</strong>
            </div>
          </div>

          <div class="detail-actions">
            <button type="button" class="btn btn-primary btn-lg" id="btnDetailAddCart" ${isOut ? "disabled" : ""}>
              ${ICONS.cart}
              <span>${isOut ? "Stok Habis" : "+ Keranjang"}</span>
            </button>
            <button type="button" class="btn btn-outline-red btn-lg" id="btnDetailBuyNow" ${isOut ? "disabled" : ""}>
              <span>Beli Langsung</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  if (!isOut) {
    const qtyInput = document.getElementById("detailQtyInput");
    const btnMinus = document.getElementById("detailQtyMinus");
    const btnPlus = document.getElementById("detailQtyPlus");
    const subtotalEl = document.getElementById("detailLiveSubtotal");

    let selectedSize = "";
    const sizeOptionsWrap = document.getElementById("detailSizeOptions");
    const sizePickedEl = document.getElementById("detailSelectedSizeText");
    const sizeErrorEl = document.getElementById("detailSizeError");

    if (hasSizes && sizeOptionsWrap) {
      sizeOptionsWrap.addEventListener("click", (evt) => {
        const pill = evt.target.closest("[data-size-option]");
        if (!pill || pill.disabled) return;
        selectedSize = pill.dataset.sizeOption || "";
        sizeOptionsWrap.querySelectorAll(".size-pill").forEach((btn) => {
          const isActive = btn.dataset.sizeOption === selectedSize;
          btn.classList.toggle("active", isActive);
          btn.setAttribute("aria-pressed", String(isActive));
        });
        if (sizePickedEl) {
          sizePickedEl.innerHTML = `Dipilih: <strong>${escapeHtml(selectedSize)}</strong>`;
        }
        if (sizeErrorEl) {
          sizeErrorEl.classList.remove("visible");
        }
      });
    }

    const requireSelectedSize = () => {
      if (!hasSizes) return true;
      if (selectedSize) return true;
      if (sizeErrorEl) sizeErrorEl.classList.add("visible");
      showToast("Silakan pilih ukuran terlebih dahulu.", "danger");
      const firstPill = sizeOptionsWrap ? sizeOptionsWrap.querySelector(".size-pill") : null;
      if (firstPill) firstPill.focus();
      return false;
    };

    const syncQty = (val) => {
      const clamped = Math.min(product.stock, Math.max(1, parseInt(val, 10) || 1));
      qtyInput.value = String(clamped);
      subtotalEl.textContent = formatRupiah(product.price * clamped);
      btnMinus.disabled = clamped <= 1;
      btnPlus.disabled = clamped >= product.stock;
      return clamped;
    };

    syncQty(1);
    btnMinus.addEventListener("click", () => syncQty((parseInt(qtyInput.value, 10) || 1) - 1));
    btnPlus.addEventListener("click", () => syncQty((parseInt(qtyInput.value, 10) || 1) + 1));
    qtyInput.addEventListener("change", () => syncQty(qtyInput.value));

    document.getElementById("btnDetailAddCart").addEventListener("click", () => {
      if (!requireSelectedSize()) return;
      addToCart(product.id, syncQty(qtyInput.value), null, selectedSize);
    });
    document.getElementById("btnDetailBuyNow").addEventListener("click", () => {
      if (!requireSelectedSize()) return;
      if (addToCart(product.id, syncQty(qtyInput.value), null, selectedSize)) {
        navigateTo("pemesanan");
      }
    });
  }

  if (relatedGrid) {
    const sameCat = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category);
    const others = PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category);
    relatedGrid.innerHTML = [...sameCat, ...others].slice(0, 4).map(createProductCardHTML).join("");
  }
}

function renderCartView() {
  reconcileCartWithProducts();

  const wrapper = document.getElementById("cartContentWrapper");
  const emptyState = document.getElementById("cartEmptyState");
  const listEl = document.getElementById("cartItemsList");
  if (!wrapper || !emptyState || !listEl) return;

  if (state.cart.length === 0) {
    wrapper.hidden = true;
    emptyState.hidden = false;
    return;
  }

  wrapper.hidden = false;
  emptyState.hidden = true;

  listEl.innerHTML = state.cart
    .map((item) => {
      const prod = getProductById(item.id);
      if (!prod) return "";
      const cleanSize = normalizeSize(item.size);
      const sizeAttr = escapeHtml(cleanSize);
      const atMax = getCartQtyForProduct(prod.id) >= prod.stock;
      return `
        <div class="cart-item">
          <button type="button" class="cart-thumb" data-detail="${prod.id}" aria-label="Detail ${escapeHtml(prod.name)}">
            <img src="${prod.image}" alt="${escapeHtml(prod.name)}">
          </button>
          <div>
            <div class="cart-item-title-row">
              <button type="button" class="cart-item-name" data-detail="${prod.id}">${escapeHtml(prod.name)}</button>
              ${renderSizeTagHTML(cleanSize)}
            </div>
            <div class="cart-item-submeta">${formatRupiah(prod.price)} / ${escapeHtml(prod.unit)} &bull; Stok ${prod.stock}</div>
            <div class="qty-stepper">
              <button type="button" class="qty-btn" data-cart-minus="${prod.id}" data-cart-size="${sizeAttr}" aria-label="Kurangi">${ICONS.minus}</button>
              <input type="text" class="qty-input" value="${item.qty}" readonly aria-label="Jumlah">
              <button type="button" class="qty-btn" data-cart-plus="${prod.id}" data-cart-size="${sizeAttr}" aria-label="Tambah" ${atMax ? "disabled" : ""}>${ICONS.plus}</button>
            </div>
          </div>
          <div class="cart-item-right">
            <div class="cart-line-total">${formatRupiah(prod.price * item.qty)}</div>
            <button type="button" class="btn btn-ghost-danger btn-sm" data-cart-remove="${prod.id}" data-cart-size="${sizeAttr}">
              ${ICONS.trash}<span>Hapus</span>
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  const { totalQty, totalPrice, uniqueCount } = getCartTotals();
  document.getElementById("cartHeaderItemCount").textContent = uniqueCount;
  document.getElementById("cartSummaryCount").textContent = `${totalQty} item`;
  document.getElementById("cartSummarySubtotal").textContent = formatRupiah(totalPrice);
  document.getElementById("cartSummaryTotal").textContent = formatRupiah(totalPrice);
}

function clearCheckoutValidation() {
  document.getElementById("checkoutAlert").hidden = true;
  clearFieldInvalid("inputNama", "errorNama");
  clearFieldInvalid("inputKelas", "errorKelas");
  const errPay = document.getElementById("errorPayment");
  if (errPay) errPay.classList.remove("visible");
  const subBox = document.getElementById("paymentSubBox");
  if (subBox) subBox.classList.remove("is-invalid");
}

function updateCheckoutPaymentSummary() {
  const sumEl = document.getElementById("checkoutSummaryPayment");
  if (!sumEl) return;
  const method = PAYMENT_METHODS[state.selectedPaymentKey];
  if (!method) {
    sumEl.textContent = "Belum dipilih";
    return;
  }
  if (method.options) {
    sumEl.textContent = state.selectedPaymentSub
      ? `${method.label} — ${state.selectedPaymentSub}`
      : `${method.label} (pilih tujuan)`;
  } else {
    sumEl.textContent = method.label;
  }
}

function renderCheckoutPaymentPanel() {
  const panel = document.getElementById("paymentDetailPanel");
  if (!panel) return;
  const method = PAYMENT_METHODS[state.selectedPaymentKey] || PAYMENT_METHODS.tunai;

  if (method.options) {
    const btns = method.options
      .map((opt) => {
        const active = state.selectedPaymentSub === opt.id ? "active" : "";
        return `
          <button type="button" class="payment-sub-btn ${active}" data-payment-sub="${escapeHtml(opt.id)}">
            <span>${escapeHtml(opt.name)}</span>
          </button>
        `;
      })
      .join("");
    panel.innerHTML = `
      <div class="payment-sub-box" id="paymentSubBox">
        <div class="payment-sub-title">${escapeHtml(method.subTitle)} <span class="req">*</span></div>
        <div class="payment-sub-grid">${btns}</div>
      </div>
    `;
  } else {
    panel.innerHTML = `
      <div class="payment-info-note">
        ${ICONS.info}
        <span>${escapeHtml(method.info)}</span>
      </div>
    `;
  }

  updateCheckoutPaymentSummary();
}

function selectPaymentMethod(methodKey) {
  if (!PAYMENT_METHODS[methodKey]) return;
  state.selectedPaymentKey = methodKey;
  state.selectedPaymentSub = "";
  const errPay = document.getElementById("errorPayment");
  if (errPay) errPay.classList.remove("visible");
  renderCheckoutPaymentPanel();
}

function selectPaymentSubOption(subId) {
  state.selectedPaymentSub = subId;
  const errPay = document.getElementById("errorPayment");
  if (errPay) errPay.classList.remove("visible");
  renderCheckoutPaymentPanel();
}

function renderCheckoutView() {
  reconcileCartWithProducts();
  clearCheckoutValidation();

  const wrapper = document.getElementById("checkoutContentWrapper");
  const emptyState = document.getElementById("checkoutEmptyState");
  const miniList = document.getElementById("checkoutMiniList");
  if (!wrapper || !emptyState || !miniList) return;

  if (state.cart.length === 0) {
    wrapper.hidden = true;
    emptyState.hidden = false;
    return;
  }

  wrapper.hidden = false;
  emptyState.hidden = true;

  const namaInput = document.getElementById("inputNama");
  const kelasInput = document.getElementById("inputKelas");
  if (state.session && state.session.role === "pembeli") {
    if (namaInput && !namaInput.value.trim()) namaInput.value = state.session.name || "";
    if (kelasInput && !kelasInput.value) kelasInput.value = state.session.kelas || "";
  }

  const checkedPay = document.querySelector('input[name="paymentMethod"]:checked');
  if (checkedPay && PAYMENT_METHODS[checkedPay.value]) {
    state.selectedPaymentKey = checkedPay.value;
  } else {
    state.selectedPaymentKey = "tunai";
  }
  renderCheckoutPaymentPanel();

  miniList.innerHTML = state.cart
    .map((item) => {
      const prod = getProductById(item.id);
      if (!prod) return "";
      const sizeBadge = renderSizeTagHTML(item.size);
      return `
        <li class="mini-order-item">
          <span>${escapeHtml(prod.name)}${sizeBadge ? ` ${sizeBadge}` : ""} <strong class="tabular" style="color: var(--ink-muted);">×${item.qty}</strong></span>
          <span class="mini-order-sub">${formatRupiah(prod.price * item.qty)}</span>
        </li>
      `;
    })
    .join("");

  const { totalQty, totalPrice } = getCartTotals();
  document.getElementById("checkoutSummaryCount").textContent = `${totalQty} item`;
  document.getElementById("checkoutSummaryTotal").textContent = formatRupiah(totalPrice);
}

function generateOrderNumber() {
  const year = new Date().getFullYear();
  let code = "";
  let tries = 0;
  do {
    code = `SKP-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
    tries++;
  } while (state.orders.some((o) => o.orderNumber === code) && tries < 20);
  return code;
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  reconcileCartWithProducts();

  if (state.cart.length === 0) {
    showToast("Keranjang kosong. Tambahkan produk terlebih dahulu.", "danger");
    navigateTo("katalog");
    return;
  }

  clearCheckoutValidation();

  const namaInput = document.getElementById("inputNama");
  const kelasInput = document.getElementById("inputKelas");
  const catatanInput = document.getElementById("inputCatatan");
  const selectedPickup = document.querySelector('input[name="pickupSlot"]:checked');
  const selectedPayRadio = document.querySelector('input[name="paymentMethod"]:checked');

  const namaVal = String(namaInput.value || "").trim();
  const kelasVal = String(kelasInput.value || "").trim();
  const catatanVal = String(catatanInput.value || "").trim();
  const pickupVal = selectedPickup
    ? selectedPickup.value
    : "Istirahat Pertama (09.45 WITA)";
  const payKey = selectedPayRadio ? selectedPayRadio.value : state.selectedPaymentKey;
  const payMethodObj = PAYMENT_METHODS[payKey] || null;

  let firstInvalid = null;
  if (namaVal.length < 3) {
    setFieldInvalid("inputNama", "errorNama");
    firstInvalid = firstInvalid || namaInput;
  }
  if (!kelasVal) {
    setFieldInvalid("inputKelas", "errorKelas");
    firstInvalid = firstInvalid || kelasInput;
  }

  let selectedSubObj = null;
  if (!payMethodObj) {
    const errPay = document.getElementById("errorPayment");
    if (errPay) {
      errPay.textContent = "Silakan pilih metode pembayaran terlebih dahulu.";
      errPay.classList.add("visible");
    }
    firstInvalid = firstInvalid || document.getElementById("paymentMethodGroup");
  } else if (payMethodObj.options) {
    selectedSubObj =
      payMethodObj.options.find((opt) => opt.id === state.selectedPaymentSub) || null;
    if (!selectedSubObj) {
      const errPay = document.getElementById("errorPayment");
      if (errPay) {
        errPay.textContent =
          payKey === "ewallet"
            ? "Silakan pilih salah satu penyedia E-Wallet (DANA, GoPay, OVO, atau ShopeePay)."
            : "Silakan pilih salah satu Bank tujuan (BRI, BNI, atau Bank SulutGo).";
        errPay.classList.add("visible");
      }
      const subBox = document.getElementById("paymentSubBox");
      if (subBox) subBox.classList.add("is-invalid");
      firstInvalid = firstInvalid || subBox || document.getElementById("paymentMethodGroup");
    }
  }

  if (firstInvalid) {
    document.getElementById("checkoutAlert").hidden = false;
    if (typeof firstInvalid.focus === "function") firstInvalid.focus();
    return;
  }

  const requestedByProd = {};
  for (const item of state.cart) {
    requestedByProd[item.id] = (requestedByProd[item.id] || 0) + item.qty;
  }
  for (const [prodId, neededQty] of Object.entries(requestedByProd)) {
    const prod = getProductById(prodId);
    if (!prod || prod.stock < neededQty) {
      showToast(`Stok untuk ${prod ? prod.name : prodId} tidak mencukupi.`, "danger");
      renderCheckoutView();
      return;
    }
  }

  const itemsDetail = state.cart
    .map((item) => {
      const prod = getProductById(item.id);
      if (!prod) return null;
      return {
        id: prod.id,
        name: prod.name,
        size: normalizeSize(item.size),
        price: prod.price,
        qty: item.qty,
        subtotal: prod.price * item.qty
      };
    })
    .filter(Boolean);

  itemsDetail.forEach((ordered) => {
    const target = getProductById(ordered.id);
    if (target) {
      target.stock = Math.max(0, target.stock - ordered.qty);
      target.sold = (target.sold || 0) + ordered.qty;
    }
  });
  saveStoredProducts(PRODUCTS);

  const totalItems = itemsDetail.reduce((s, i) => s + i.qty, 0);
  const totalAmount = itemsDetail.reduce((s, i) => s + i.subtotal, 0);
  const now = new Date();
  const formattedDate = now.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });

  const initialPayStatus =
    payKey === "tunai" ? "Bayar di Koperasi" : "Menunggu Pembayaran";

  const orderData = {
    orderNumber: generateOrderNumber(),
    buyerEmail: state.session ? state.session.email : "siswa@sman1siaubarat.sch.id",
    customerName: namaVal,
    customerClass: kelasVal,
    pickupSlot: pickupVal,
    note: catatanVal || "Tidak ada catatan",
    date: `${formattedDate} WITA`,
    createdAt: now.toISOString(),
    status: "Menunggu",
    paymentKey: payKey,
    paymentMethod: payMethodObj.label,
    paymentDetail: selectedSubObj ? selectedSubObj.name : "",
    paymentAccountNumber: selectedSubObj ? selectedSubObj.number : "",
    paymentAccountName: selectedSubObj
      ? selectedSubObj.accountName
      : "Koperasi SMA Negeri 1 Siau Barat",
    paymentStatus: initialPayStatus,
    items: itemsDetail,
    totalItems,
    totalAmount
  };

  state.orders.unshift(orderData);
  state.selectedReceiptOrderNumber = orderData.orderNumber;
  saveOrders();

  state.cart = [];
  saveCart();
  event.target.reset();
  state.selectedPaymentKey = "tunai";
  state.selectedPaymentSub = "";
  const counterEl = document.getElementById("catatanCounter");
  if (counterEl) counterEl.textContent = "0 / 150";

  showToast("Pesanan berhasil dibuat!", "success");
  navigateTo("konfirmasi");
}

function renderConfirmationPaymentSection(order) {
  const section = document.getElementById("confirmPaymentSection");
  if (!section) return;

  const payLabel = formatPaymentLabel(order);

  if (order.paymentStatus === "Lunas") {
    section.innerHTML = `
      <div class="pay-instruction-card is-paid">
        <div class="pay-instruction-head">
          <div class="pay-instruction-title">
            ${ICONS.check}
            <span>Pembayaran Lunas</span>
          </div>
          ${renderPaymentStatusBadgeHTML("Lunas")}
        </div>
        <p class="pay-instruction-desc">
          Pembayaran sebesar <strong class="tabular">${formatRupiah(order.totalAmount)}</strong> melalui <strong>${escapeHtml(payLabel)}</strong> telah terkonfirmasi. Tunjukkan nomor pesanan Anda kepada petugas koperasi saat pengambilan barang.
        </p>
      </div>
    `;
    return;
  }

  if (order.paymentKey === "tunai") {
    section.innerHTML = `
      <div class="pay-instruction-card">
        <div class="pay-instruction-head">
          <div class="pay-instruction-title">
            ${ICONS.info}
            <span>Instruksi Pembayaran Tunai</span>
          </div>
          ${renderPaymentStatusBadgeHTML("Bayar di Koperasi")}
        </div>
        <p class="pay-instruction-desc">
          Tunjukkan nomor pesanan Anda kepada petugas koperasi dan lakukan pembayaran tunai sebesar <strong class="tabular">${formatRupiah(order.totalAmount)}</strong> saat mengambil barang.
        </p>
      </div>
    `;
    return;
  }

  if (order.paymentKey === "qris") {
    section.innerHTML = `
      <div class="qris-card">
        <div class="qris-card-bar"></div>
        <div class="qris-card-body">
          <div class="qris-brand-row">
            <span class="qris-wordmark">QRIS</span>
            <span class="qris-std-label">Quick Response Code<br>Indonesian Standard</span>
          </div>
          <div class="qris-merchant">SKOOP — Koperasi SMA Negeri 1 Siau Barat</div>
          <div class="qris-svg-frame">${createQrisSVG(order.orderNumber)}</div>
          <div class="qris-amount-label">Total Pembayaran</div>
          <div class="qris-amount-val">${formatRupiah(order.totalAmount)}</div>
          <p class="qris-hint">Scan kode QRIS di atas menggunakan aplikasi mobile banking atau e-wallet, lalu klik tombol konfirmasi di bawah setelah transaksi selesai.</p>
          <div class="pay-action-row" style="justify-content: center;">
            <button type="button" class="btn btn-primary" data-confirm-payment="${escapeHtml(order.orderNumber)}">
              ${ICONS.check}
              <span>Konfirmasi Pembayaran</span>
            </button>
          </div>
        </div>
      </div>
    `;
    return;
  }

  const isEwallet = order.paymentKey === "ewallet";
  const destLabel = isEwallet ? `Nomor ${order.paymentDetail || "E-Wallet"}` : `Nomor Rekening ${order.paymentDetail || "Bank"}`;
  const accountNum = order.paymentAccountNumber || "0812-4488-9012";
  const accountHolder = order.paymentAccountName || "Koperasi SMA Negeri 1 Siau Barat";

  section.innerHTML = `
    <div class="pay-transfer-card">
      <div class="pay-instruction-head">
        <div class="pay-instruction-title">
          <span>Instruksi Pembayaran — ${escapeHtml(payLabel)}</span>
        </div>
        ${renderPaymentStatusBadgeHTML("Menunggu Pembayaran")}
      </div>
      <div class="pay-account-box">
        <div>
          <div style="font-size: 11px; color: var(--ink-muted); text-transform: uppercase; letter-spacing: 0.04em;">${escapeHtml(destLabel)}</div>
          <div class="pay-account-num" id="confirmPaymentAccountNum">${escapeHtml(accountNum)}</div>
          <div class="pay-account-holder">a.n. ${escapeHtml(accountHolder)}</div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-copy-text="${escapeHtml(accountNum)}">
          ${ICONS.copy}
          <span>Salin</span>
        </button>
      </div>
      <div class="pay-transfer-meta">
        <span style="color: var(--ink-secondary);">Nominal yang harus dibayar</span>
        <strong class="price-val" style="font-size: 17px; color: var(--red);">${formatRupiah(order.totalAmount)}</strong>
      </div>
      <div class="pay-action-row">
        <span style="font-size: 12px; color: var(--ink-muted);">Setelah transfer berhasil, klik tombol di samping untuk memperbarui status pembayaran.</span>
        <button type="button" class="btn btn-primary" data-confirm-payment="${escapeHtml(order.orderNumber)}">
          ${ICONS.check}
          <span>Konfirmasi Pembayaran</span>
        </button>
      </div>
    </div>
  `;
}

function confirmBuyerPayment(orderNumber) {
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return;
  order.paymentStatus = "Lunas";
  if (order.status === "Menunggu") {
    order.status = "Diproses";
  }
  saveOrders();
  showToast("Pembayaran berhasil dikonfirmasi. Pesanan kini sedang diproses.", "success");
  if (state.currentView === "konfirmasi") renderConfirmationView();
  if (state.currentView === "riwayat") renderHistoryView();
}

function promptBuyerReceiveOrder(orderNumber) {
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return;
  openConfirmModal({
    title: "Konfirmasi Pesanan Diterima?",
    message: `Pastikan seluruh barang pada pesanan ${order.orderNumber} telah Anda terima di koperasi dalam kondisi baik.`,
    confirmLabel: "Ya, Pesanan Diterima",
    variant: "primary",
    onConfirm: () => {
      order.status = "Selesai";
      if (order.paymentStatus !== "Lunas") {
        order.paymentStatus = "Lunas";
      }
      saveOrders();
      showToast(`Pesanan ${order.orderNumber} selesai. Terima kasih!`, "success");
      if (state.currentView === "riwayat") renderHistoryView();
      if (state.currentView === "konfirmasi") renderConfirmationView();
    }
  });
}

function promptBuyerCashCompleteOrder(orderNumber) {
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return;
  openConfirmModal({
    title: "Konfirmasi Bayar & Ambil?",
    message: `Konfirmasi bahwa Anda telah membayar tunai sebesar ${formatRupiah(order.totalAmount)} dan mengambil pesanan ${order.orderNumber} di loket koperasi.`,
    confirmLabel: "Ya, Bayar & Selesai",
    variant: "primary",
    onConfirm: () => {
      order.paymentStatus = "Lunas";
      order.status = "Selesai";
      saveOrders();
      showToast(`Pembayaran tunai ${order.orderNumber} lunas dan pesanan selesai.`, "success");
      if (state.currentView === "riwayat") renderHistoryView();
      if (state.currentView === "konfirmasi") renderConfirmationView();
    }
  });
}

function promptBuyerDeleteOrder(orderNumber) {
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return;

  const isUnpaidPending =
    order.status === "Menunggu" && order.paymentStatus !== "Lunas";

  if (isUnpaidPending) {
    openConfirmModal({
      title: "Batalkan & Hapus Pesanan?",
      message: `Pesanan ${order.orderNumber} belum dibayar dan akan dibatalkan. Stok produk pada pesanan ini akan otomatis dikembalikan ke katalog.`,
      confirmLabel: "Ya, Batalkan & Hapus",
      variant: "danger",
      onConfirm: () => {
        if (Array.isArray(order.items)) {
          order.items.forEach((item) => {
            const target = getProductById(item.id);
            if (target) {
              target.stock += Number(item.qty) || 0;
              target.sold = Math.max(0, (target.sold || 0) - (Number(item.qty) || 0));
            }
          });
          saveStoredProducts(PRODUCTS);
        }
        state.orders = state.orders.filter((o) => o.orderNumber !== orderNumber);
        if (state.selectedReceiptOrderNumber === orderNumber) {
          state.selectedReceiptOrderNumber = null;
        }
        saveOrders();
        showToast("Pesanan berhasil dihapus.", "success");
        if (state.currentView === "riwayat") renderHistoryView();
      }
    });
    return;
  }

  openConfirmModal({
    title: "Hapus Pesanan dari Riwayat?",
    message: `Pesanan ${order.orderNumber} akan dihapus dari daftar Pesanan Saya.`,
    confirmLabel: "Ya, Hapus",
    variant: "danger",
    onConfirm: () => {
      order.hiddenByBuyer = true;
      if (state.selectedReceiptOrderNumber === orderNumber) {
        state.selectedReceiptOrderNumber = null;
      }
      saveOrders();
      showToast("Pesanan berhasil dihapus.", "success");
      if (state.currentView === "riwayat") renderHistoryView();
    }
  });
}

function buyOrderAgain(orderNumber) {
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order || !Array.isArray(order.items)) return;

  let addedCount = 0;
  let skippedCount = 0;
  order.items.forEach((item) => {
    const prod = getProductById(item.id);
    if (!prod || prod.stock <= 0) {
      skippedCount++;
      return;
    }
    const cleanSize = productHasSizes(prod)
      ? normalizeSize(item.size) || prod.sizes[0]
      : "";
    const remaining = prod.stock - getCartQtyForProduct(prod.id);
    if (remaining <= 0) {
      skippedCount++;
      return;
    }
    const addQty = Math.min(remaining, Math.max(1, Number(item.qty) || 1));
    const existing = state.cart.find(
      (c) => c.id === prod.id && normalizeSize(c.size) === cleanSize
    );
    if (existing) {
      existing.qty += addQty;
    } else {
      state.cart.push({ id: prod.id, size: cleanSize, qty: addQty });
    }
    addedCount++;
  });

  if (addedCount === 0) {
    showToast("Stok produk pada pesanan ini sedang habis.", "danger");
    return;
  }

  saveCart();
  showToast(
    skippedCount > 0
      ? `${addedCount} produk ditambahkan ke keranjang (${skippedCount} produk stok habis).`
      : "Produk pesanan ditambahkan kembali ke keranjang.",
    "success"
  );
  navigateTo("keranjang");
}

function markOrderPaymentPaidByAdmin(orderNumber, fromModal = false) {
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return;
  order.paymentStatus = "Lunas";
  if (order.paymentKey !== "tunai" && order.status === "Menunggu") {
    order.status = "Diproses";
  }
  saveOrders();
  showToast(`Pembayaran ${orderNumber} ditandai Lunas.`, "success");
  if (state.currentView === "admin") renderAdminDashboard();
  if (fromModal) openOrderDetailModal(orderNumber);
}

function completeOrderWithPaymentByAdmin(orderNumber, fromModal = false) {
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return;
  order.paymentStatus = "Lunas";
  order.status = "Selesai";
  saveOrders();
  showToast(`Pembayaran ${orderNumber} lunas dan pesanan ditandai Selesai.`, "success");
  if (state.currentView === "admin") renderAdminDashboard();
  if (fromModal) openOrderDetailModal(orderNumber);
}

function renderConfirmationView() {
  const wrapper = document.getElementById("confirmContentWrapper");
  const emptyState = document.getElementById("confirmEmptyState");
  if (!wrapper || !emptyState) return;

  const buyerOrders = getBuyerOrders();
  const order =
    buyerOrders.find((o) => o.orderNumber === state.selectedReceiptOrderNumber) ||
    buyerOrders[0] ||
    null;

  if (!order) {
    wrapper.hidden = true;
    emptyState.hidden = false;
    return;
  }

  wrapper.hidden = false;
  emptyState.hidden = true;

  document.getElementById("confirmOrderNumber").textContent = order.orderNumber;
  document.getElementById("confirmOrderName").textContent = order.customerName;
  document.getElementById("confirmOrderClass").textContent = order.customerClass;
  document.getElementById("confirmOrderPickup").textContent = order.pickupSlot;
  document.getElementById("confirmOrderDate").textContent = order.date;
  document.getElementById("confirmOrderPaymentMethod").textContent = formatPaymentLabel(order);
  document.getElementById("confirmOrderPaymentStatus").innerHTML = renderPaymentStatusBadgeHTML(order.paymentStatus);
  document.getElementById("confirmOrderNote").textContent = order.note;
  document.getElementById("confirmTotalItems").textContent = `${order.totalItems} item`;
  document.getElementById("confirmTotalAmount").textContent = formatRupiah(order.totalAmount);
  document.getElementById("confirmOrderStatusBadge").innerHTML = renderStatusBadgeHTML(order.status);

  renderConfirmationPaymentSection(order);

  document.getElementById("confirmTableBody").innerHTML = order.items
    .map((item) => {
      const sizeBadge = renderSizeTagHTML(item.size);
      return `
      <tr>
        <td>
          <strong>${escapeHtml(item.name)}</strong>${sizeBadge ? ` ${sizeBadge}` : ""}
        </td>
        <td class="text-right tabular">${item.qty}</td>
        <td class="text-right price-val">${formatRupiah(item.price)}</td>
        <td class="text-right price-val"><strong>${formatRupiah(item.subtotal)}</strong></td>
      </tr>
    `;
    })
    .join("");
}

function renderHistoryView() {
  const toolbar = document.getElementById("historyToolbar");
  const filterGroup = document.getElementById("historyStatusFilter");
  const listEl = document.getElementById("historyOrdersList");
  const emptyState = document.getElementById("historyEmptyState");
  const metaEl = document.getElementById("historyCountMeta");
  if (!listEl || !emptyState) return;

  const myOrders = getBuyerOrders();
  if (metaEl) metaEl.textContent = `${myOrders.length} pesanan`;

  if (myOrders.length === 0) {
    if (toolbar) toolbar.hidden = true;
    listEl.innerHTML = "";
    emptyState.hidden = false;
    document.getElementById("historyEmptyTitle").textContent = "Belum Ada Pesanan";
    document.getElementById("historyEmptyDesc").textContent =
      "Anda belum memiliki riwayat pesanan. Mulai belanja perlengkapan sekolah di katalog.";
    return;
  }

  if (toolbar) toolbar.hidden = false;

  const tabs = ["Semua", ...ORDER_STATUSES];
  filterGroup.innerHTML = tabs
    .map((st) => {
      const count = st === "Semua" ? myOrders.length : myOrders.filter((o) => o.status === st).length;
      const active = state.historyStatusFilter === st ? "active" : "";
      return `
        <button type="button" class="filter-chip ${active}" data-history-status="${escapeHtml(st)}">
          <span>${escapeHtml(st)}</span>
          <span class="filter-chip-count">(${count})</span>
        </button>
      `;
    })
    .join("");

  const filtered =
    state.historyStatusFilter === "Semua"
      ? myOrders
      : myOrders.filter((o) => o.status === state.historyStatusFilter);

  if (filtered.length === 0) {
    listEl.innerHTML = "";
    emptyState.hidden = false;
    document.getElementById("historyEmptyTitle").textContent =
      `Tidak Ada Pesanan "${state.historyStatusFilter}"`;
    document.getElementById("historyEmptyDesc").textContent =
      "Pilih tab status lain untuk melihat seluruh riwayat pesanan Anda.";
    return;
  }

  emptyState.hidden = true;

  listEl.innerHTML = filtered
    .map((order) => {
      const currentIdx = Math.max(0, ORDER_STATUSES.indexOf(order.status));
      const isDoneAll = order.status === "Selesai";

      const trackerHTML = ORDER_STATUSES.map((st, idx) => {
        let cls = "tracker-step";
        if (isDoneAll) cls += " done-all";
        else if (idx === currentIdx && st === "Siap Diambil") cls += " ready-step";
        else if (idx === currentIdx) cls += " current";
        else if (idx < currentIdx) cls += " reached";
        return `
          <div class="${cls}">
            <div class="tracker-step-bar"></div>
            <div class="tracker-step-label">${escapeHtml(st)}</div>
          </div>
        `;
      }).join("");

      const itemsHTML = order.items
        .map((i) => {
          const sizeBadge = renderSizeTagHTML(i.size);
          return `
          <li class="history-item-row">
            <span>${escapeHtml(i.name)}${sizeBadge ? ` ${sizeBadge}` : ""} <strong class="tabular" style="color: var(--ink-muted);">×${i.qty}</strong></span>
            <span class="price-val">${formatRupiah(i.subtotal)}</span>
          </li>
        `;
        })
        .join("");

      const payLabel = formatPaymentLabel(order);
      const isCash = order.paymentKey === "tunai";
      const isPendingPay = !isCash && order.paymentStatus === "Menunggu Pembayaran" && order.status !== "Selesai";

      let contextualActionBtn = "";
      if (order.status === "Selesai") {
        contextualActionBtn = `
          <button type="button" class="btn btn-outline-red btn-sm" data-buy-again="${escapeHtml(order.orderNumber)}">
            ${ICONS.cart}<span>Beli Lagi</span>
          </button>
        `;
      } else if (isPendingPay) {
        contextualActionBtn = `
          <button type="button" class="btn btn-primary btn-sm" data-view-receipt="${escapeHtml(order.orderNumber)}">
            <span>Bayar Sekarang</span>
          </button>
        `;
      } else if (order.status === "Siap Diambil" && isCash) {
        contextualActionBtn = `
          <button type="button" class="btn btn-primary btn-sm" data-buyer-cash-complete="${escapeHtml(order.orderNumber)}">
            ${ICONS.check}<span>Proses Bayar &amp; Ambil</span>
          </button>
        `;
      } else if (order.status === "Siap Diambil" && !isCash) {
        contextualActionBtn = `
          <button type="button" class="btn btn-primary btn-sm" data-buyer-receive="${escapeHtml(order.orderNumber)}">
            ${ICONS.check}<span>Pesanan Diterima</span>
          </button>
        `;
      }

      const isUnpaidPending =
        order.status === "Menunggu" && order.paymentStatus !== "Lunas";
      const deleteLabel = isUnpaidPending ? "Batalkan & Hapus" : "Hapus";

      return `
        <article class="history-card">
          <div class="history-head">
            <div>
              <div class="history-order-num">${escapeHtml(order.orderNumber)}</div>
              <div class="history-sub">${escapeHtml(order.customerName)} (${escapeHtml(order.customerClass)}) &bull; ${escapeHtml(order.pickupSlot)} &bull; <span class="tabular">${escapeHtml(order.date)}</span></div>
            </div>
            <div>${renderStatusBadgeHTML(order.status)}</div>
          </div>
          <div class="history-payment-row">
            <div class="history-payment-badges">
              <span class="pay-method-tag">${escapeHtml(payLabel)}</span>
              ${renderPaymentStatusBadgeHTML(order.paymentStatus)}
            </div>
          </div>
          <div class="history-tracker">${trackerHTML}</div>
          <ul class="history-items">${itemsHTML}</ul>
          <div class="history-foot">
            <div>
              <span style="font-size: 12px; color: var(--ink-muted);">Total (${order.totalItems} item): </span>
              <strong class="price-val" style="font-size: 16px; color: var(--red);">${formatRupiah(order.totalAmount)}</strong>
            </div>
            <div class="history-foot-actions">
              <button type="button" class="btn-order-delete" data-buyer-delete-order="${escapeHtml(order.orderNumber)}">
                ${ICONS.trash}<span>${deleteLabel}</span>
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-view-receipt="${escapeHtml(order.orderNumber)}">
                ${ICONS.receipt}<span>Lihat Struk</span>
              </button>
              ${contextualActionBtn}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

/* ==========================================================================
   DASHBOARD ADMIN / SELLER CENTRE (#admin)
   ========================================================================== */
function setAdminTab(tabName) {
  const valid = ["overview", "products", "orders"];
  state.adminTab = valid.includes(tabName) ? tabName : "overview";
  const nextHash = state.adminTab === "overview" ? "#admin" : `#admin/${state.adminTab}`;
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  }
  renderAdminDashboard();
}

function renderAdminDashboard() {
  document.querySelectorAll(".admin-nav-btn").forEach((btn) => {
    const active = btn.dataset.adminTab === state.adminTab;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  document.querySelectorAll(".admin-tab-panel").forEach((p) => {
    p.hidden = p.id !== `admin-panel-${state.adminTab}`;
  });

  document.getElementById("adminTabProductCount").textContent = PRODUCTS.length;
  document.getElementById("adminTabOrderCount").textContent = state.orders.length;

  populateCategorySelects();
  renderAdminOverview();
  if (state.adminTab === "products") renderAdminProductsTable();
  if (state.adminTab === "orders") renderAdminOrdersTable();
}

function renderAdminOverview() {
  const uniqueProducts = deduplicateProducts(PRODUCTS);
  const pendingCount = state.orders.filter((o) => o.status === "Menunggu").length;
  const paidOrders = state.orders.filter((o) => o.paymentStatus === "Lunas");
  const revenue = paidOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const lowStock = uniqueProducts.filter((p) => p.stock < 10).sort((a, b) => a.stock - b.stock);

  document.getElementById("kpiTotalProducts").textContent = uniqueProducts.length;
  const catCountEl = document.getElementById("kpiCategoryCountSub");
  if (catCountEl) catCountEl.textContent = `${PRODUCT_CATEGORIES.length} kategori aktif`;
  document.getElementById("kpiTotalOrders").textContent = state.orders.length;
  document.getElementById("kpiPendingOrdersSub").textContent = `${pendingCount} menunggu diproses`;
  document.getElementById("kpiTotalRevenue").textContent = formatRupiah(revenue);
  const paidSubEl = document.getElementById("kpiPaidOrdersSub");
  if (paidSubEl) paidSubEl.textContent = `${paidOrders.length} pesanan lunas`;
  document.getElementById("kpiLowStock").textContent = lowStock.length;
  document.getElementById("kpiLowStockCard").classList.toggle("kpi-card-warn", lowStock.length > 0);

  const recentEl = document.getElementById("adminRecentOrdersList");
  const recent = state.orders.slice(0, 5);
  if (recent.length === 0) {
    recentEl.innerHTML = `<div style="padding: 20px 0; text-align: center; color: var(--ink-muted); font-size: 13px;">Belum ada pesanan masuk dari Pembeli.</div>`;
  } else {
    recentEl.innerHTML = recent
      .map(
        (o) => `
        <div class="compact-row">
          <div style="min-width: 0;">
            <div style="display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
              <button type="button" class="link-red order-code" data-admin-order-detail="${escapeHtml(o.orderNumber)}">${escapeHtml(o.orderNumber)}</button>
              ${renderStatusBadgeHTML(o.status)}
              ${renderPaymentStatusBadgeHTML(o.paymentStatus)}
            </div>
            <div style="font-size: 12px; color: var(--ink-muted); margin-top: 2px;">${escapeHtml(o.customerName)} (${escapeHtml(o.customerClass)}) &bull; ${escapeHtml(formatPaymentLabel(o))} &bull; ${o.totalItems} item</div>
          </div>
          <strong class="price-val" style="flex-shrink: 0;">${formatRupiah(o.totalAmount)}</strong>
        </div>
      `
      )
      .join("");
  }

  const lowEl = document.getElementById("adminLowStockList");
  if (lowStock.length === 0) {
    lowEl.innerHTML = `<div style="padding: 20px 0; text-align: center; color: var(--ink-muted); font-size: 13px;">Seluruh produk memiliki stok 10 unit atau lebih.</div>`;
  } else {
    lowEl.innerHTML = lowStock
      .map((p) => {
        const cls = p.stock === 0 ? "stock-pill stock-pill-out" : "stock-pill stock-pill-low";
        return `
          <div class="compact-row">
            <div style="min-width: 0;">
              <div style="font-weight: 600; font-size: 13px;">${escapeHtml(p.name)}</div>
              <div style="font-size: 11.5px; color: var(--ink-muted);" class="sku-code">${escapeHtml(p.id)} &bull; ${escapeHtml(p.category)}</div>
            </div>
            <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
              <span class="${cls}">${p.stock} ${escapeHtml(p.unit)}</span>
              <button type="button" class="btn btn-outline btn-sm" data-admin-edit-product="${escapeHtml(p.id)}">Restok</button>
            </div>
          </div>
        `;
      })
      .join("");
  }
}

function renderAdminProductsTable() {
  const tbody = document.getElementById("adminProductsTableBody");
  const wrap = document.getElementById("adminProductsTableWrap");
  const emptyEl = document.getElementById("adminProductsEmpty");

  const q = state.adminProductSearch.trim().toLowerCase();
  const filtered = deduplicateProducts(PRODUCTS).filter((p) => {
    const matchCat =
      state.adminProductCategory === "Semua" || p.category === state.adminProductCategory;
    const matchQ =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.id.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (filtered.length === 0) {
    wrap.hidden = true;
    emptyEl.hidden = false;
    tbody.innerHTML = "";
    return;
  }

  wrap.hidden = false;
  emptyEl.hidden = true;

  tbody.innerHTML = filtered
    .map((p) => {
      const sCls =
        p.stock === 0
          ? "stock-pill stock-pill-out"
          : p.stock < 10
            ? "stock-pill stock-pill-low"
            : "stock-pill";
      return `
        <tr>
          <td>
            <div class="tbl-prod">
              <img src="${p.image}" alt="${escapeHtml(p.name)}" class="tbl-thumb">
              <div>
                <div style="font-weight: 600;">${escapeHtml(p.name)}</div>
                <div style="font-size: 11.5px; color: var(--ink-muted); max-width: 240px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(p.shortDesc)}</div>
              </div>
            </div>
          </td>
          <td class="sku-code" style="white-space: nowrap; color: var(--ink-secondary);">${escapeHtml(p.id)}</td>
          <td style="white-space: nowrap;">${escapeHtml(p.category)}</td>
          <td class="text-right price-val" style="white-space: nowrap; font-weight: 600;">${formatRupiah(p.price)}</td>
          <td class="text-right" style="white-space: nowrap;"><span class="${sCls}">${p.stock}</span></td>
          <td class="text-right tabular" style="white-space: nowrap; color: var(--ink-secondary);">${p.sold || 0}</td>
          <td class="text-right" style="white-space: nowrap;">
            <div style="display: inline-flex; gap: 6px;">
              <button type="button" class="btn btn-outline btn-sm" data-admin-edit-product="${escapeHtml(p.id)}">${ICONS.edit}<span>Edit</span></button>
              <button type="button" class="btn btn-ghost-danger btn-sm" data-admin-delete-product="${escapeHtml(p.id)}">${ICONS.trash}<span>Hapus</span></button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function populateCategorySelects() {
  const filterSel = document.getElementById("adminProductCategoryFilter");
  if (filterSel) {
    const prev = filterSel.value || state.adminProductCategory || "Semua";
    filterSel.innerHTML = [
      `<option value="Semua">Semua Kategori</option>`,
      ...PRODUCT_CATEGORIES.map(
        (cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`
      )
    ].join("");
    filterSel.value =
      prev === "Semua" || isValidCategory(prev) ? prev : "Semua";
  }

  const formSel = document.getElementById("prodInputCategory");
  if (formSel) {
    const prev = formSel.value;
    formSel.innerHTML = PRODUCT_CATEGORIES.map(
      (cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`
    ).join("");
    formSel.value = isValidCategory(prev) ? prev : PRODUCT_CATEGORIES[0];
  }
}

function populateProductImageSelect(extraLocalPath = "") {
  const sel = document.getElementById("prodInputImage");
  if (!sel) return;
  const opts = [...CATALOG_IMAGE_OPTIONS];
  const cleanedExtra = String(extraLocalPath || "").trim();
  if (
    cleanedExtra &&
    isLocalAssetImagePath(cleanedExtra) &&
    !opts.some((opt) => opt.value === cleanedExtra)
  ) {
    opts.push({
      value: cleanedExtra,
      label: cleanedExtra.replace(/^assets\/images\//i, "")
    });
  }
  sel.innerHTML = opts
    .map(
      (opt) =>
        `<option value="${escapeHtml(opt.value)}">${escapeHtml(opt.label)}</option>`
    )
    .join("");
}

function updateProductModalPreview() {
  const sel = document.getElementById("prodInputImage");
  const imgEl = document.getElementById("prodPreviewImg");
  const previewSrc =
    state.modalUploadedImage ||
    (sel && sel.value) ||
    CATALOG_IMAGE_OPTIONS[0].value;
  if (imgEl) imgEl.src = previewSrc;
}

function setUploadedPhotoUI(dataUrl, labelText = "") {
  state.modalUploadedImage = dataUrl || "";
  const statusEl = document.getElementById("prodUploadStatus");
  const clearBtn = document.getElementById("btnClearUploadedPhoto");
  if (statusEl) {
    statusEl.textContent = labelText;
    statusEl.hidden = !dataUrl;
  }
  if (clearBtn) {
    clearBtn.hidden = !dataUrl;
  }
  updateProductModalPreview();
}

function clearProductUploadedPhoto() {
  const fileInp = document.getElementById("prodInputFile");
  if (fileInp) fileInp.value = "";
  setUploadedPhotoUI("", "");
}

function handleProductFileUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (!file.type || !file.type.startsWith("image/")) {
    showToast("Pilih file gambar yang valid (PNG, JPG, atau WebP).", "danger");
    event.target.value = "";
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    showToast("Ukuran foto maksimal 2 MB agar tersimpan lancar.", "danger");
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const result = typeof reader.result === "string" ? reader.result : "";
    if (!result) return;
    setUploadedPhotoUI(result, file.name);
    showToast("Foto produk berhasil dimuat.", "info");
  };
  reader.onerror = () => {
    showToast("Gagal membaca file foto dari perangkat.", "danger");
  };
  reader.readAsDataURL(file);
}

function migrateStoredProductImages() {
  PRODUCTS = initProducts();
}

function clearProductFormValidation() {
  document.getElementById("productFormAlert").hidden = true;
  const errNameEl = document.getElementById("errProdName");
  if (errNameEl) errNameEl.textContent = "Nama produk minimal 3 karakter.";
  [
    ["prodInputName", "errProdName"],
    ["prodInputPrice", "errProdPrice"],
    ["prodInputStock", "errProdStock"],
    ["prodInputUnit", "errProdUnit"],
    ["prodInputDesc", "errProdDesc"]
  ].forEach(([inp, err]) => clearFieldInvalid(inp, err));
}

function openProductFormModal(productId = null) {
  populateCategorySelects();
  clearProductFormValidation();
  const existing = productId ? getProductById(productId) : null;

  document.getElementById("prodEditId").value = existing ? existing.id : "";
  document.getElementById("productFormTitle").textContent = existing
    ? `Edit Produk — ${existing.id}`
    : "Tambah Produk Baru";
  document.getElementById("btnSaveProduct").textContent = existing
    ? "Simpan Perubahan"
    : "Simpan Produk";

  document.getElementById("prodInputName").value = existing ? existing.name : "";
  document.getElementById("prodInputCategory").value =
    existing && isValidCategory(existing.category)
      ? existing.category
      : PRODUCT_CATEGORIES[0];
  document.getElementById("prodInputPrice").value = existing ? String(existing.price) : "";
  document.getElementById("prodInputStock").value = existing ? String(existing.stock) : "";

  const unitSel = document.getElementById("prodInputUnit");
  const targetUnit = existing ? existing.unit : "pcs";
  const standardUnits = ["pcs", "pak", "buah", "lembar", "pasang", "stel"];
  unitSel.value = standardUnits.includes(targetUnit) ? targetUnit : "pcs";

  const fileInp = document.getElementById("prodInputFile");
  if (fileInp) fileInp.value = "";

  const imgSel = document.getElementById("prodInputImage");
  if (existing && isUploadedPhotoDataUrl(existing.image)) {
    populateProductImageSelect();
    imgSel.value = CATALOG_IMAGE_OPTIONS[0].value;
    setUploadedPhotoUI(existing.image, "Foto unggahan tersimpan");
  } else {
    const validLocalPath =
      existing && isValidProductImage(existing.image) ? existing.image : "";
    populateProductImageSelect(validLocalPath);
    imgSel.value = validLocalPath || CATALOG_IMAGE_OPTIONS[0].value;
    setUploadedPhotoUI("", "");
  }

  document.getElementById("prodInputDesc").value = existing ? existing.shortDesc : "";

  updateProductModalPreview();
  openModal("productFormModal");
}

function handleProductCrudSubmit(event) {
  event.preventDefault();
  clearProductFormValidation();

  const editId = String(document.getElementById("prodEditId").value || "").trim();
  const nameVal = String(document.getElementById("prodInputName").value || "").trim();
  const rawCatVal = String(document.getElementById("prodInputCategory").value || "").trim();
  const catVal = isValidCategory(rawCatVal) ? rawCatVal : PRODUCT_CATEGORIES[0];
  const priceRaw = String(document.getElementById("prodInputPrice").value ?? "").trim();
  const stockRaw = String(document.getElementById("prodInputStock").value ?? "").trim();
  const unitVal = String(document.getElementById("prodInputUnit").value || "").trim();
  const selectedImg = String(document.getElementById("prodInputImage").value || "").trim();
  const finalImage =
    state.modalUploadedImage ||
    (isValidProductImage(selectedImg) ? selectedImg : CATALOG_IMAGE_OPTIONS[0].value);
  const descVal = String(document.getElementById("prodInputDesc").value || "").trim();

  const priceVal = Number(priceRaw);
  const stockVal = Number(stockRaw);

  let firstInvalid = null;
  if (nameVal.length < 3) {
    setFieldInvalid("prodInputName", "errProdName", "Nama produk minimal 3 karakter.");
    firstInvalid = firstInvalid || document.getElementById("prodInputName");
  } else {
    const normalizedName = nameVal.toLowerCase();
    const isDuplicateName = PRODUCTS.some(
      (p) =>
        p.id !== editId &&
        String(p.name || "").trim().toLowerCase() === normalizedName
    );
    if (isDuplicateName) {
      setFieldInvalid(
        "prodInputName",
        "errProdName",
        "Produk dengan nama tersebut sudah terdaftar."
      );
      firstInvalid = firstInvalid || document.getElementById("prodInputName");
    }
  }
  if (priceRaw === "" || !Number.isFinite(priceVal) || priceVal < 100) {
    setFieldInvalid("prodInputPrice", "errProdPrice");
    firstInvalid = firstInvalid || document.getElementById("prodInputPrice");
  }
  if (stockRaw === "" || !Number.isFinite(stockVal) || stockVal < 0 || !Number.isInteger(stockVal)) {
    setFieldInvalid("prodInputStock", "errProdStock");
    firstInvalid = firstInvalid || document.getElementById("prodInputStock");
  }
  if (!unitVal) {
    setFieldInvalid("prodInputUnit", "errProdUnit");
    firstInvalid = firstInvalid || document.getElementById("prodInputUnit");
  }
  if (descVal.length < 8) {
    setFieldInvalid("prodInputDesc", "errProdDesc");
    firstInvalid = firstInvalid || document.getElementById("prodInputDesc");
  }

  if (firstInvalid) {
    document.getElementById("productFormAlert").hidden = false;
    firstInvalid.focus();
    return;
  }

  if (editId) {
    const idx = PRODUCTS.findIndex((p) => p.id === editId);
    if (idx !== -1) {
      const current = PRODUCTS[idx];
      const previous = PRODUCTS[idx];
      PRODUCTS[idx] = hydrateProduct({
        ...current,
        name: nameVal,
        category: catVal,
        price: Math.round(priceVal),
        stock: stockVal,
        unit: unitVal,
        image: finalImage,
        sizes:
          Array.isArray(current.sizes) && current.sizes.length > 0
            ? current.sizes
            : isSizedCategory(catVal)
              ? [...DEFAULT_UNIFORM_SIZES]
              : [],
        shortDesc: descVal,
        description: current.shortDesc === current.description ? descVal : current.description
      });
      PRODUCTS = deduplicateProducts(PRODUCTS);
      if (!saveStoredProducts(PRODUCTS)) {
        PRODUCTS[idx] = previous;
        showToast("Penyimpanan browser penuh. Gunakan foto berukuran lebih kecil.", "danger");
        return;
      }
      reconcileCartWithProducts();
      closeModal("productFormModal");
      renderAdminDashboard();
      showToast(`Produk ${editId} berhasil diperbarui.`, "success");
    }
  } else {
    const newId = generateNextProductId(PRODUCTS);
    const created = hydrateProduct({
      id: newId,
      name: nameVal,
      category: catVal,
      price: Math.round(priceVal),
      stock: stockVal,
      sold: 0,
      unit: unitVal,
      featured: false,
      image: finalImage,
      sizes: isSizedCategory(catVal) ? [...DEFAULT_UNIFORM_SIZES] : [],
      shortDesc: descVal,
      description: descVal
    });
    PRODUCTS.push(created);
    PRODUCTS = deduplicateProducts(PRODUCTS);
    if (!saveStoredProducts(PRODUCTS)) {
      PRODUCTS = PRODUCTS.filter((p) => p.id !== newId);
      showToast("Penyimpanan browser penuh. Gunakan foto berukuran lebih kecil.", "danger");
      return;
    }
    closeModal("productFormModal");
    renderAdminDashboard();
    showToast(`Produk baru (${newId}) ditambahkan ke katalog.`, "success");
  }
}

function promptDeleteProduct(productId) {
  const prod = getProductById(productId);
  if (!prod) return;
  openConfirmModal({
    title: `Hapus ${prod.id}?`,
    message: `Produk "${prod.name}" akan dihapus dari katalog. Anda dapat memulihkan 16 produk awal kapan saja lewat tombol Reset.`,
    confirmLabel: "Hapus Produk",
    onConfirm: () => {
      PRODUCTS = PRODUCTS.filter((p) => p.id !== productId);
      saveStoredProducts(PRODUCTS);
      reconcileCartWithProducts();
      renderAdminDashboard();
      showToast(`${prod.name} dihapus dari katalog.`, "info");
    }
  });
}

function promptResetProducts() {
  openConfirmModal({
    title: "Reset ke 16 Data Default?",
    message:
      "Seluruh perubahan harga, stok, dan produk tambahan akan dikembalikan ke 16 produk bawaan. Data pesanan yang tercatat tetap dipertahankan.",
    confirmLabel: "Ya, Reset Katalog",
    onConfirm: () => {
      PRODUCTS = resetStoredProductsToDefault();
      reconcileCartWithProducts();
      state.adminProductSearch = "";
      state.adminProductCategory = "Semua";
      const sInp = document.getElementById("adminProductSearch");
      const cSel = document.getElementById("adminProductCategoryFilter");
      if (sInp) sInp.value = "";
      if (cSel) cSel.value = "Semua";
      renderAdminDashboard();
      showToast("Katalog dikembalikan ke 16 data default.", "success");
    }
  });
}

function renderAdminNextStepHTML(order, fromModal = false) {
  const modalAttr = fromModal ? ' data-from-modal="true"' : "";
  const idAttr = escapeHtml(order.orderNumber);
  if (order.status === "Menunggu") {
    return `<button type="button" class="btn btn-primary btn-sm" data-admin-next-step="${idAttr}" data-next-status="Diproses"${modalAttr}>Proses</button>`;
  }
  if (order.status === "Diproses") {
    return `<button type="button" class="btn btn-primary btn-sm" data-admin-next-step="${idAttr}" data-next-status="Siap Diambil"${modalAttr}>Siap Diambil</button>`;
  }
  if (order.status === "Siap Diambil") {
    if (order.paymentStatus !== "Lunas") {
      return `<button type="button" class="btn btn-primary btn-sm" data-admin-complete-paid="${idAttr}"${modalAttr}>Proses Bayar &amp; Selesai</button>`;
    }
    return `<button type="button" class="btn btn-primary btn-sm" data-admin-next-step="${idAttr}" data-next-status="Selesai"${modalAttr}>Selesaikan</button>`;
  }
  return `<span class="admin-done-label">${ICONS.check}<span>Selesai</span></span>`;
}

function renderAdminOrdersTable() {
  const filterGroup = document.getElementById("adminOrderStatusFilter");
  const tbody = document.getElementById("adminOrdersTableBody");
  const wrap = document.getElementById("adminOrdersTableWrap");
  const emptyEl = document.getElementById("adminOrdersEmpty");
  const metaEl = document.getElementById("adminOrdersCountMeta");

  if (metaEl) metaEl.textContent = `${state.orders.length} pesanan`;

  const tabs = ["Semua", ...ORDER_STATUSES];
  filterGroup.innerHTML = tabs
    .map((st) => {
      const count =
        st === "Semua" ? state.orders.length : state.orders.filter((o) => o.status === st).length;
      const active = state.adminOrderStatusFilter === st ? "active" : "";
      return `
        <button type="button" class="filter-chip ${active}" data-admin-order-filter="${escapeHtml(st)}">
          <span>${escapeHtml(st)}</span>
          <span class="filter-chip-count">(${count})</span>
        </button>
      `;
    })
    .join("");

  const filtered =
    state.adminOrderStatusFilter === "Semua"
      ? state.orders
      : state.orders.filter((o) => o.status === state.adminOrderStatusFilter);

  if (filtered.length === 0) {
    wrap.hidden = true;
    emptyEl.hidden = false;
    tbody.innerHTML = "";
    document.getElementById("adminOrdersEmptyTitle").textContent =
      state.orders.length === 0
        ? "Belum Ada Pesanan Masuk"
        : `Tidak Ada Pesanan "${state.adminOrderStatusFilter}"`;
    return;
  }

  wrap.hidden = false;
  emptyEl.hidden = true;

  tbody.innerHTML = filtered
    .map((order) => {
      const key = getStatusKey(order.status);
      const opts = ORDER_STATUSES.map(
        (st) => `<option value="${escapeHtml(st)}" ${order.status === st ? "selected" : ""}>${escapeHtml(st)}</option>`
      ).join("");

      const isPaid = order.paymentStatus === "Lunas";
      const payLabel = formatPaymentLabel(order);
      const sizedSummary = order.items
        .filter((it) => normalizeSize(it.size))
        .map((it) => `${it.size} ×${it.qty}`)
        .join(", ");

      return `
        <tr>
          <td class="order-code" style="white-space: nowrap; font-weight: 700;">${escapeHtml(order.orderNumber)}</td>
          <td>
            <div style="font-weight: 600;">${escapeHtml(order.customerName)}</div>
            <div style="font-size: 11.5px; color: var(--ink-muted);">Kelas ${escapeHtml(order.customerClass)}</div>
          </td>
          <td style="white-space: nowrap;">
            <div class="tabular" style="font-size: 12.5px;">${escapeHtml(order.date)}</div>
            <div style="font-size: 11.5px; color: var(--ink-muted);">${escapeHtml(order.pickupSlot)}</div>
          </td>
          <td style="white-space: nowrap;">
            <button type="button" class="link-red" data-admin-order-detail="${escapeHtml(order.orderNumber)}">
              <span>${order.items.length} produk (${order.totalItems} item)</span>
              ${ICONS.arrowUpRight}
            </button>
            ${
              sizedSummary
                ? `<div style="margin-top: 3px; font-size: 11px; color: var(--ink-secondary);">Ukuran: <strong>${escapeHtml(sizedSummary)}</strong></div>`
                : ""
            }
          </td>
          <td style="white-space: nowrap;">
            <div class="admin-pay-cell">
              <div style="font-size: 12px; font-weight: 600; color: var(--ink);">${escapeHtml(payLabel)}</div>
              <div style="display: inline-flex; align-items: center; gap: 6px;">
                ${renderPaymentStatusBadgeHTML(order.paymentStatus)}
                ${
                  isPaid
                    ? ""
                    : `<button type="button" class="btn btn-outline-red btn-mark-paid" data-admin-mark-paid="${escapeHtml(order.orderNumber)}">Tandai Lunas</button>`
                }
              </div>
            </div>
          </td>
          <td class="text-right price-val" style="white-space: nowrap; font-weight: 700;">${formatRupiah(order.totalAmount)}</td>
          <td style="white-space: nowrap;">
            <select class="status-select status-select-${key}" data-admin-status-select="${escapeHtml(order.orderNumber)}" aria-label="Ubah status ${escapeHtml(order.orderNumber)}">
              ${opts}
            </select>
          </td>
          <td class="text-right" style="white-space: nowrap;">
            ${renderAdminNextStepHTML(order, false)}
          </td>
        </tr>
      `;
    })
    .join("");
}

function updateOrderStatus(orderNumber, nextStatus, fromModal = false) {
  if (!ORDER_STATUSES.includes(nextStatus)) return;
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return;
  order.status = nextStatus;
  if (nextStatus === "Selesai" && order.paymentStatus !== "Lunas") {
    order.paymentStatus = "Lunas";
  }
  saveOrders();
  showToast(`Status ${orderNumber} diubah menjadi "${nextStatus}".`, "success");
  if (state.currentView === "admin") renderAdminDashboard();
  if (fromModal) openOrderDetailModal(orderNumber);
}

function openOrderDetailModal(orderNumber) {
  const order = state.orders.find((o) => o.orderNumber === orderNumber);
  if (!order) return;

  document.getElementById("orderDetailTitle").textContent = `Pesanan ${order.orderNumber}`;
  document.getElementById("orderDetailSubtitle").textContent =
    `${order.customerName} (Kelas ${order.customerClass}) · ${order.date}`;

  const key = getStatusKey(order.status);
  const opts = ORDER_STATUSES.map(
    (st) => `<option value="${escapeHtml(st)}" ${order.status === st ? "selected" : ""}>${escapeHtml(st)}</option>`
  ).join("");

  const rows = order.items
    .map((i) => {
      const sizeBadge = renderSizeTagHTML(i.size);
      return `
      <tr>
        <td>
          <strong>${escapeHtml(i.name)}</strong>${sizeBadge ? ` ${sizeBadge}` : ""}
          <div class="sku-code" style="font-size: 11px; color: var(--ink-muted);">${escapeHtml(i.id)}</div>
        </td>
        <td class="text-right tabular">${i.qty}</td>
        <td class="text-right price-val">${formatRupiah(i.price)}</td>
        <td class="text-right price-val"><strong>${formatRupiah(i.subtotal)}</strong></td>
      </tr>
    `;
    })
    .join("");

  const isPaid = order.paymentStatus === "Lunas";
  const payLabel = formatPaymentLabel(order);

  document.getElementById("orderDetailBody").innerHTML = `
    <div class="receipt-ref-row" style="margin-bottom: 14px;">
      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        <div id="modalOrderStatusBadge">${renderStatusBadgeHTML(order.status)}</div>
        ${renderPaymentStatusBadgeHTML(order.paymentStatus)}
      </div>
      <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
        ${renderAdminNextStepHTML(order, true)}
        ${
          !isPaid && order.status !== "Siap Diambil"
            ? `<button type="button" class="btn btn-outline-red btn-sm" data-admin-mark-paid="${escapeHtml(order.orderNumber)}" data-from-modal="true">${ICONS.check}<span>Tandai Lunas</span></button>`
            : ""
        }
        <select id="modalOrderStatusSelect" class="status-select status-select-${key}" data-admin-status-select="${escapeHtml(order.orderNumber)}">
          ${opts}
        </select>
      </div>
    </div>
    <dl class="receipt-meta-grid" style="margin-bottom: 14px; padding-bottom: 14px;">
      <div><dt>Pemesan</dt><dd>${escapeHtml(order.customerName)}</dd></div>
      <div><dt>Kelas</dt><dd>${escapeHtml(order.customerClass)}</dd></div>
      <div><dt>Jadwal Pengambilan</dt><dd>${escapeHtml(order.pickupSlot)}</dd></div>
      <div><dt>Metode Pembayaran</dt><dd>${escapeHtml(payLabel)}</dd></div>
      <div class="receipt-meta-full"><dt>Catatan</dt><dd>${escapeHtml(order.note)}</dd></div>
    </dl>
    <div class="receipt-table-wrap">
      <table class="receipt-table">
        <thead><tr><th>Produk</th><th class="text-right">Qty</th><th class="text-right">Harga</th><th class="text-right">Subtotal</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <div class="receipt-total-box" style="margin-bottom: 0;">
      <div class="receipt-grand"><span>Total Pembayaran</span><span class="price-val">${formatRupiah(order.totalAmount)}</span></div>
    </div>
  `;

  openModal("orderDetailModal");
}

function copyTextToClipboard(text, successMsg = "Nomor berhasil disalin") {
  const value = String(text || "").trim();
  if (!value) return;
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(value)
      .then(() => showToast(successMsg, "info"))
      .catch(() => fallbackCopy(value, successMsg));
  } else {
    fallbackCopy(value, successMsg);
  }
}

function copyOrderNumber() {
  const code = document.getElementById("confirmOrderNumber").textContent.trim();
  copyTextToClipboard(code, `Nomor ${code} disalin.`);
}

function fallbackCopy(text, successMsg = "Nomor berhasil disalin") {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    showToast(successMsg, "info");
  } catch (error) {
    showToast("Gagal menyalin nomor.", "danger");
  }
  ta.remove();
}

/* ==========================================================================
   INISIALISASI & EVENT LISTENERS GLOBAL
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  migrateAllLegacyAppStorage();
  PRODUCTS = initProducts();
  state.users = loadUsers();
  state.session = loadSession();
  syncSessionWithUsers();
  state.cart = loadCart();
  state.orders = loadOrders();

  populateCategorySelects();
  populateProductImageSelect();
  updateBuyerBadges();

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeAllAccountDropdowns();
      closeAllModals();
    }
  });

  // Delegasi klik global
  document.addEventListener("click", (event) => {
    const ddTrigger = event.target.closest("[data-toggle-dropdown]");
    if (ddTrigger) {
      toggleAccountDropdown(ddTrigger.dataset.toggleDropdown, ddTrigger);
      return;
    }

    const openProfileBtn = event.target.closest("[data-open-profile]");
    if (openProfileBtn) {
      if (openProfileBtn.dataset.openProfile === "admin") {
        openAdminProfileModal();
      } else {
        openBuyerProfileModal();
      }
      return;
    }

    if (!event.target.closest(".account-menu")) {
      closeAllAccountDropdowns();
    }

    const closeBtn = event.target.closest("[data-close-modal]");
    if (closeBtn) {
      closeModal(closeBtn.dataset.closeModal);
      return;
    }
    if (event.target.classList.contains("modal-backdrop")) {
      closeModal(event.target.id);
      return;
    }

    const passToggle = event.target.closest("[data-toggle-pass]");
    if (passToggle) {
      const targetInput = document.getElementById(passToggle.dataset.togglePass);
      if (targetInput) {
        const show = targetInput.type === "password";
        targetInput.type = show ? "text" : "password";
        passToggle.innerHTML = show ? ICONS.eyeOff : ICONS.eye;
      }
      return;
    }

    const actionBtn = event.target.closest("[data-action]");
    if (actionBtn && actionBtn.dataset.action === "logout") {
      handleLogout();
      return;
    }

    const adminTab = event.target.closest("[data-admin-tab]");
    if (adminTab) {
      closeAllAccountDropdowns();
      setAdminTab(adminTab.dataset.adminTab);
      return;
    }

    const editProd = event.target.closest("[data-admin-edit-product]");
    if (editProd) {
      openProductFormModal(editProd.dataset.adminEditProduct);
      return;
    }
    const delProd = event.target.closest("[data-admin-delete-product]");
    if (delProd) {
      promptDeleteProduct(delProd.dataset.adminDeleteProduct);
      return;
    }
    const adminOrderFilter = event.target.closest("[data-admin-order-filter]");
    if (adminOrderFilter) {
      state.adminOrderStatusFilter = adminOrderFilter.dataset.adminOrderFilter;
      renderAdminOrdersTable();
      return;
    }
    const orderDetailBtn = event.target.closest("[data-admin-order-detail]");
    if (orderDetailBtn) {
      openOrderDetailModal(orderDetailBtn.dataset.adminOrderDetail);
      return;
    }

    const homeCat = event.target.closest("[data-home-cat]");
    if (homeCat) {
      state.homeQuickCategory = homeCat.dataset.homeCat;
      renderHomeView();
      return;
    }
    const openCat = event.target.closest("[data-open-category]");
    if (openCat) {
      event.preventDefault();
      state.activeCategory = openCat.dataset.openCategory;
      state.searchQuery = "";
      const hs = document.getElementById("headerSearchInput");
      if (hs) hs.value = "";
      const hc = document.getElementById("headerSearchClear");
      if (hc) hc.hidden = true;
      navigateTo("katalog");
      return;
    }
    const catChip = event.target.closest("[data-category]");
    if (catChip) {
      state.activeCategory = catChip.dataset.category;
      renderCatalog();
      return;
    }
    const histFilter = event.target.closest("[data-history-status]");
    if (histFilter) {
      state.historyStatusFilter = histFilter.dataset.historyStatus;
      renderHistoryView();
      return;
    }
    const receiptBtn = event.target.closest("[data-view-receipt]");
    if (receiptBtn) {
      state.selectedReceiptOrderNumber = receiptBtn.dataset.viewReceipt;
      navigateTo("konfirmasi");
      return;
    }

    const paySubBtn = event.target.closest("[data-payment-sub]");
    if (paySubBtn) {
      selectPaymentSubOption(paySubBtn.dataset.paymentSub);
      return;
    }
    const confirmPayBtn = event.target.closest("[data-confirm-payment]");
    if (confirmPayBtn) {
      confirmBuyerPayment(confirmPayBtn.dataset.confirmPayment);
      return;
    }
    const backBtn = event.target.closest("[data-go-back]");
    if (backBtn) {
      event.preventDefault();
      goBack(backBtn.dataset.goBack || "beranda");
      return;
    }

    const buyerDeleteOrderBtn = event.target.closest("[data-buyer-delete-order]");
    if (buyerDeleteOrderBtn) {
      promptBuyerDeleteOrder(buyerDeleteOrderBtn.dataset.buyerDeleteOrder);
      return;
    }

    const buyerReceiveBtn = event.target.closest("[data-buyer-receive]");
    if (buyerReceiveBtn) {
      promptBuyerReceiveOrder(buyerReceiveBtn.dataset.buyerReceive);
      return;
    }
    const buyerCashCompleteBtn = event.target.closest("[data-buyer-cash-complete]");
    if (buyerCashCompleteBtn) {
      promptBuyerCashCompleteOrder(buyerCashCompleteBtn.dataset.buyerCashComplete);
      return;
    }
    const buyAgainBtn = event.target.closest("[data-buy-again]");
    if (buyAgainBtn) {
      buyOrderAgain(buyAgainBtn.dataset.buyAgain);
      return;
    }
    const copyBtn = event.target.closest("[data-copy-text]");
    if (copyBtn) {
      copyTextToClipboard(copyBtn.dataset.copyText, "Nomor berhasil disalin");
      return;
    }
    const markPaidBtn = event.target.closest("[data-admin-mark-paid]");
    if (markPaidBtn) {
      markOrderPaymentPaidByAdmin(
        markPaidBtn.dataset.adminMarkPaid,
        markPaidBtn.dataset.fromModal === "true"
      );
      return;
    }
    const nextStepBtn = event.target.closest("[data-admin-next-step]");
    if (nextStepBtn) {
      updateOrderStatus(
        nextStepBtn.dataset.adminNextStep,
        nextStepBtn.dataset.nextStatus,
        nextStepBtn.dataset.fromModal === "true"
      );
      return;
    }
    const completePaidBtn = event.target.closest("[data-admin-complete-paid]");
    if (completePaidBtn) {
      completeOrderWithPaymentByAdmin(
        completePaidBtn.dataset.adminCompletePaid,
        completePaidBtn.dataset.fromModal === "true"
      );
      return;
    }

    const detailBtn = event.target.closest("[data-detail]");
    if (detailBtn) {
      event.preventDefault();
      navigateTo("detail", detailBtn.dataset.detail);
      return;
    }
    const addCartBtn = event.target.closest("[data-add-cart]");
    if (addCartBtn) {
      event.preventDefault();
      addToCart(addCartBtn.dataset.addCart, 1, addCartBtn);
      return;
    }
    const goTarget = event.target.closest("[data-go]");
    if (goTarget) {
      event.preventDefault();
      navigateTo(goTarget.dataset.go);
      return;
    }
    const cMinus = event.target.closest("[data-cart-minus]");
    if (cMinus) {
      updateCartQuantity(cMinus.dataset.cartMinus, -1, cMinus.dataset.cartSize || "");
      return;
    }
    const cPlus = event.target.closest("[data-cart-plus]");
    if (cPlus) {
      updateCartQuantity(cPlus.dataset.cartPlus, 1, cPlus.dataset.cartSize || "");
      return;
    }
    const cRem = event.target.closest("[data-cart-remove]");
    if (cRem) {
      removeFromCart(cRem.dataset.cartRemove, cRem.dataset.cartSize || "");
      return;
    }
  });

  // Perubahan metode pembayaran Checkout & status pesanan Admin
  document.addEventListener("change", (event) => {
    if (event.target && event.target.name === "paymentMethod") {
      selectPaymentMethod(event.target.value);
      return;
    }
    const sel = event.target.closest("[data-admin-status-select]");
    if (!sel) return;
    const orderNumber = sel.dataset.adminStatusSelect;
    const nextStatus = sel.value;
    updateOrderStatus(orderNumber, nextStatus, sel.id === "modalOrderStatusSelect");
  });

  // Unified Login & Modal Daftar Akun Siswa
  document.getElementById("unifiedLoginForm").addEventListener("submit", handleUnifiedLoginSubmit);
  document.getElementById("registerForm").addEventListener("submit", handleRegisterSubmit);

  document.getElementById("btnOpenRegisterModal").addEventListener("click", () => {
    clearRegisterErrors();
    document.getElementById("registerForm").reset();
    openModal("registerModal");
    setTimeout(() => document.getElementById("regNama")?.focus(), 50);
  });

  // Clear error real-time pada form Login & Daftar
  [
    ["loginEmail", "errLoginEmail", "unifiedLoginAlert"],
    ["loginPassword", "errLoginPassword", "unifiedLoginAlert"],
    ["regNama", "errRegNama", "registerAlert"],
    ["regKelas", "errRegKelas", "registerAlert"],
    ["regEmail", "errRegEmail", "registerAlert"],
    ["regPassword", "errRegPassword", "registerAlert"]
  ].forEach(([inpId, errId, alertId]) => {
    const el = document.getElementById(inpId);
    if (!el) return;
    const clearFn = () => {
      clearFieldInvalid(inpId, errId);
      const al = document.getElementById(alertId);
      if (al) al.hidden = true;
    };
    el.addEventListener("input", clearFn);
    el.addEventListener("change", clearFn);
  });

  // Header Search Bar Pembeli
  const headerSearchForm = document.getElementById("headerSearchForm");
  const headerSearchInput = document.getElementById("headerSearchInput");
  const headerSearchClear = document.getElementById("headerSearchClear");

  headerSearchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.searchQuery = headerSearchInput.value;
    if (state.currentView !== "katalog") {
      navigateTo("katalog");
    } else {
      renderCatalog();
    }
  });

  headerSearchInput.addEventListener("input", () => {
    state.searchQuery = headerSearchInput.value;
    headerSearchClear.hidden = state.searchQuery.trim().length === 0;
    if (state.currentView === "katalog") renderCatalog();
  });

  const clearHeaderQuery = () => {
    state.searchQuery = "";
    headerSearchInput.value = "";
    headerSearchClear.hidden = true;
    if (state.currentView === "katalog") renderCatalog();
  };

  headerSearchClear.addEventListener("click", () => {
    clearHeaderQuery();
    headerSearchInput.focus();
  });
  document.getElementById("btnClearQueryBanner").addEventListener("click", clearHeaderQuery);

  document.getElementById("sortSelect").addEventListener("change", (event) => {
    state.sortBy = event.target.value;
    renderCatalog();
  });

  document.getElementById("resetCatalogBtn").addEventListener("click", () => {
    state.activeCategory = "Semua";
    state.sortBy = "relevant";
    clearHeaderQuery();
    renderCatalog();
  });

  // Keranjang & Checkout
  document.getElementById("btnClearCart").addEventListener("click", clearCart);
  document.getElementById("btnToCheckout").addEventListener("click", () => navigateTo("pemesanan"));
  document.getElementById("checkoutForm").addEventListener("submit", handleCheckoutSubmit);

  document.getElementById("inputNama").addEventListener("input", (e) => {
    if (e.target.value.trim().length >= 3) clearFieldInvalid("inputNama", "errorNama");
  });
  document.getElementById("inputKelas").addEventListener("change", (e) => {
    if (e.target.value) clearFieldInvalid("inputKelas", "errorKelas");
  });
  document.getElementById("inputCatatan").addEventListener("input", (e) => {
    document.getElementById("catatanCounter").textContent = `${e.target.value.length} / 150`;
  });

  document.getElementById("btnCopyOrderNumber").addEventListener("click", copyOrderNumber);
  document.getElementById("btnPrintOrder").addEventListener("click", () => window.print());

  // Seller Centre Admin Controls
  document.getElementById("btnOverviewAddProduct").addEventListener("click", () => openProductFormModal(null));
  document.getElementById("btnAdminAddProduct").addEventListener("click", () => openProductFormModal(null));
  document.getElementById("btnAdminResetProducts").addEventListener("click", promptResetProducts);
  document.getElementById("adminProductSearch").addEventListener("input", (e) => {
    state.adminProductSearch = e.target.value;
    renderAdminProductsTable();
  });
  document.getElementById("adminProductCategoryFilter").addEventListener("change", (e) => {
    state.adminProductCategory = e.target.value;
    renderAdminProductsTable();
  });

  // Modal Form CRUD Produk
  document.getElementById("productCrudForm").addEventListener("submit", handleProductCrudSubmit);
  document.getElementById("prodInputImage").addEventListener("change", () => {
    clearProductUploadedPhoto();
    updateProductModalPreview();
  });
  document.getElementById("prodInputFile").addEventListener("change", handleProductFileUpload);
  document.getElementById("btnClearUploadedPhoto").addEventListener("click", clearProductUploadedPhoto);
  [
    ["prodInputName", "errProdName"],
    ["prodInputPrice", "errProdPrice"],
    ["prodInputStock", "errProdStock"],
    ["prodInputUnit", "errProdUnit"],
    ["prodInputDesc", "errProdDesc"]
  ].forEach(([inpId, errId]) => {
    const fieldEl = document.getElementById(inpId);
    const clearErr = () => {
      clearFieldInvalid(inpId, errId);
      document.getElementById("productFormAlert").hidden = true;
    };
    fieldEl.addEventListener("input", clearErr);
    fieldEl.addEventListener("change", clearErr);
  });

  // Modal Profil Pembeli & Profil Admin
  document.getElementById("buyerProfileForm").addEventListener("submit", handleBuyerProfileSubmit);
  document.getElementById("bpInputName").addEventListener("input", () => {
    clearFieldInvalid("bpInputName", "errBpName");
    document.getElementById("buyerProfileAlert").hidden = true;
    updateBuyerProfileCardPreview();
  });
  document.getElementById("bpInputKelas").addEventListener("change", () => {
    clearFieldInvalid("bpInputKelas", "errBpKelas");
    document.getElementById("buyerProfileAlert").hidden = true;
    updateBuyerProfileCardPreview();
  });
  document.getElementById("bpInputPhone").addEventListener("input", () => {
    clearFieldInvalid("bpInputPhone", "errBpPhone");
    document.getElementById("buyerProfileAlert").hidden = true;
  });

  document.getElementById("adminProfileForm").addEventListener("submit", handleAdminProfileSubmit);
  document.getElementById("apInputName").addEventListener("input", () => {
    clearFieldInvalid("apInputName", "errApName");
    document.getElementById("adminProfileAlert").hidden = true;
    updateAdminProfileCardPreview();
  });
  document.getElementById("apInputJabatan").addEventListener("change", () => {
    clearFieldInvalid("apInputJabatan", "errApJabatan");
    document.getElementById("adminProfileAlert").hidden = true;
    updateAdminProfileCardPreview();
  });
  [
    ["apInputShopName", "errApShopName"],
    ["apInputHours", "errApHours"]
  ].forEach(([inpId, errId]) => {
    document.getElementById(inpId).addEventListener("input", () => {
      clearFieldInvalid(inpId, errId);
      document.getElementById("adminProfileAlert").hidden = true;
    });
  });

  // Modal Konfirmasi Hapus / Reset
  document.getElementById("btnConfirmModalOk").addEventListener("click", () => {
    const fn = state.pendingConfirmAction;
    state.pendingConfirmAction = null;
    closeModal("confirmActionModal");
    if (typeof fn === "function") fn();
  });

  // Sinkronisasi otomatis lintas-tab localStorage
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_PRODUCTS_KEY) {
      PRODUCTS = initProducts();
      reconcileCartWithProducts();
      if (state.session) navigateTo(state.currentView, null, false);
    } else if (event.key === STORAGE_ORDERS_KEY) {
      state.orders = loadOrders();
      updateBuyerBadges();
      if (state.session) navigateTo(state.currentView, null, false);
    } else if (event.key === STORAGE_USERS_KEY) {
      state.users = loadUsers();
      syncSessionWithUsers();
      if (state.session?.role === "admin") syncAdminProfileUI();
      if (state.session?.role === "pembeli") syncBuyerProfileUI();
    }
  });

  window.addEventListener("hashchange", syncFromHash);
  syncFromHash();
});
