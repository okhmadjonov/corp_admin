/**
 * Demo baza (backend ulanguncha). Brauzerning localStorage'ida saqlanadi,
 * tuzilishi DS.Persistence jadvallariga mos. "Demo ma'lumotni tiklash" uni qaytadan quradi.
 */
import * as catalog from "@/mock/catalog";
import type {
  AgeCategory,
  ClothingType,
  Gender,
  Order,
  OrderItem,
  Product,
  Purchase,
  PurchaseSource,
  RoleName,
  Season,
  User,
} from "@/types/domain";

const STORAGE_KEY = "ds_admin_demo_db_v1";

type Stored<T, K extends keyof T> = Omit<T, K>;

export interface DbUser extends Stored<User, "purchasesCount" | "ordersCount"> {
  password: string; // demo: ochiq; backend'da Identity hash
}
export type DbAgeCategory = Stored<AgeCategory, "productsCount">;
export type DbClothingType = Stored<ClothingType, "productsCount">;
export type DbProduct = Stored<Product, "purchasesCount">;
export type DbOrder = Stored<Order, "userName" | "userPhone" | "items"> & {
  items: { productId: string; price: number }[];
};
export type DbPurchase = Pick<Purchase, "id" | "userId" | "productId" | "source" | "orderNumber" | "createdAt">;

export interface Db {
  users: DbUser[];
  genders: Gender[];
  seasons: Season[];
  ageCategories: DbAgeCategory[];
  clothingTypes: DbClothingType[];
  products: DbProduct[];
  orders: DbOrder[];
  purchases: DbPurchase[];
}

// ---------- yordamchilar ----------

/** Seed uchun barqaror Guid (UUIDv7 ko'rinishida) */
function gid(kind: number, n: number): string {
  const k = kind.toString(16).padStart(4, "0");
  return `0193f${k.slice(0, 3)}-${k}-7000-8000-${n.toString(16).padStart(12, "0")}`;
}

export const newId = () => crypto.randomUUID();

/** Takrorlanadigan "tasodif" (seed bir xil chiqishi uchun) */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

const DAY = 86_400_000;

// ---------- seed ----------

const CUSTOMERS = [
  "Dilnoza Karimova", "Sardor Aliyev", "Madina Yusupova", "Jasur Rahimov", "Nilufar Tosheva",
  "Bekzod Ergashev", "Gulnora Saidova", "Shahzod Qodirov", "Malika Nazarova", "Otabek Mirzayev",
  "Zarina Xolmatova", "Aziz Usmonov", "Kamola Abdullayeva", "Rustam Sobirov", "Feruza Islomova",
  "Doniyor Hamidov", "Sevara Jo'rayeva", "Ulug'bek Norboyev", "Mohira Qosimova", "Javohir Tursunov",
  "Lola Raximova", "Sherzod Bakirov", "Nodira Fayzullayeva", "Akmal Murodov",
];

/** Demo kirish ma'lumotlari (login sahifasida ko'rsatiladi) */
export const DEMO_ACCOUNTS: { phone: string; password: string; role: RoleName; fullName: string }[] = [
  { phone: "998901234567", password: "admin123", role: "SuperAdmin", fullName: "Super Admin" },
  { phone: "998907654321", password: "operator1", role: "Operator", fullName: "Operator Demo" },
];

function seed(): Db {
  const now = Date.now();
  const rand = rng(20261222);
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)];

  const genders: Gender[] = catalog.GENDERS.map((g, i) => ({ id: gid(1, i + 1), slug: g.slug, name: g.name }));
  const genderId = (slug: string) => genders.find((g) => g.slug === slug)!.id;

  const seasons: Season[] = catalog.SEASONS.map((s, i) => ({ id: gid(2, i + 1), slug: s.slug, name: s.name }));
  const seasonId = (slug: string) => seasons.find((s) => s.slug === slug)!.id;

  const ageCategories: DbAgeCategory[] = catalog.AGE_CATEGORIES.map((a, i) => ({
    id: gid(3, i + 1),
    genderId: genderId(a.gender),
    name: a.name,
    minAgeMonths: a.minMonths,
    maxAgeMonths: a.maxMonths,
    sortOrder: (i % 4) + 1,
    isActive: true,
  }));
  const ageId = (slug: string) => ageCategories[catalog.AGE_CATEGORIES.findIndex((a) => a.slug === slug)].id;

  const clothingTypes: DbClothingType[] = catalog.CLOTHING_TYPES.map((c, i) => ({
    id: gid(4, i + 1),
    slug: c.slug,
    name: c.name,
  }));
  const typeId = (slug: string) => clothingTypes.find((c) => c.slug === slug)!.id;

  const products: DbProduct[] = catalog.PRODUCTS.map((p, i) => {
    const created = new Date(p.createdAt + "T10:00:00").toISOString();
    return {
      id: gid(5, i + 1),
      slug: p.slug,
      name: p.name,
      description: p.description,
      price: p.price,
      sizeRange: p.sizeRange,
      isActive: true,
      viewsCount: p.views,
      ageCategoryId: ageId(p.age),
      clothingTypeId: typeId(p.type),
      seasonIds: p.seasons.map(seasonId),
      images: p.images.map((path, j) => ({ id: gid(6, i * 10 + j + 1), path, isMain: j === 0, sortOrder: j })),
      files: p.files.map((f, j) => ({
        id: gid(7, i * 10 + j + 1),
        originalName: f.name,
        fileType: f.type,
        contentType: f.type === "Pdf" ? "application/pdf" : "image/jpeg",
        sizeBytes: f.sizeKb * 1024,
        createdAt: created,
      })),
      createdAt: created,
      updatedAt: null,
    };
  });
  // demo: bir nechta "chala" mahsulot (dashboard'dagi ogohlantirishlar ko'rinishi uchun)
  products[products.length - 1].files = [];
  products[20].description = { ...products[20].description, en: "", ru: "" };
  products[33].isActive = false;

  const users: DbUser[] = [
    ...DEMO_ACCOUNTS.map((a, i) => ({
      id: gid(8, i + 1),
      phoneNumber: a.phone,
      fullName: a.fullName,
      role: a.role,
      isActive: true,
      preferredLanguage: "uz" as const,
      createdAt: new Date(now - (200 - i) * DAY).toISOString(),
      password: a.password,
    })),
    ...CUSTOMERS.map((fullName, i) => ({
      id: gid(8, 100 + i),
      phoneNumber: `9989${[0, 1, 3, 4, 7, 8, 9][i % 7]}${String(1000000 + Math.floor(rand() * 8999999)).slice(0, 7)}`,
      fullName,
      role: "Customer" as const,
      isActive: i !== 13,
      preferredLanguage: (["uz", "uz", "ru", "uz-Cyrl", "en"] as const)[i % 5],
      createdAt: new Date(now - Math.floor(rand() * 90 + 5) * DAY).toISOString(),
      password: "demo1234",
    })),
  ];
  const customers = users.filter((u) => u.role === "Customer");

  const paid = products.filter((p) => p.price > 0);
  const free = products.filter((p) => p.price === 0);

  const orders: DbOrder[] = [];
  const purchases: DbPurchase[] = [];
  const owned = new Set<string>();
  const addPurchase = (userId: string, productId: string, source: PurchaseSource, at: string, orderNumber: number | null) => {
    const key = `${userId}:${productId}`;
    if (owned.has(key)) return;
    owned.add(key);
    purchases.push({ id: newIdSeed(purchases.length), userId, productId, source, orderNumber, createdAt: at });
  };
  const newIdSeed = (n: number) => gid(9, n + 1);

  const ORDER_COUNT = 38;
  for (let i = 0; i < ORDER_COUNT; i++) {
    const user = pick(customers);
    const count = 1 + Math.floor(rand() * 3);
    const items = Array.from(new Set(Array.from({ length: count }, () => pick(paid)))).map((p) => ({
      productId: p.id,
      price: p.price,
    }));
    const ageDays = ((ORDER_COUNT - i) / ORDER_COUNT) * 58 + rand();
    const createdAt = new Date(now - ageDays * DAY).toISOString();
    const status = i >= ORDER_COUNT - 6 ? "Pending" : i % 9 === 4 ? "Cancelled" : "Paid";
    const paidAt = status === "Paid" ? new Date(new Date(createdAt).getTime() + 3 * 3600_000).toISOString() : null;
    const number = 1001 + i;
    orders.push({
      id: gid(10, i + 1),
      number,
      userId: user.id,
      items,
      total: items.reduce((s, x) => s + x.price, 0),
      status,
      createdAt,
      paidAt,
    });
    if (paidAt) items.forEach((it) => addPurchase(user.id, it.productId, "Order", paidAt, number));
  }

  for (let i = 0; i < 26; i++) {
    const at = new Date(now - rand() * 50 * DAY).toISOString();
    addPurchase(pick(customers).id, pick(free).id, "Free", at, null);
  }
  for (let i = 0; i < 3; i++) {
    const at = new Date(now - rand() * 20 * DAY).toISOString();
    addPurchase(customers[i * 5].id, paid[i * 7].id, "AdminGrant", at, null);
  }

  orders.reverse();
  purchases.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return { users, genders, seasons, ageCategories, clothingTypes, products, orders, purchases };
}

// ---------- saqlash ----------

let cache: Db | null = null;

export function db(): Db {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      cache = JSON.parse(raw) as Db;
      return cache;
    }
  } catch {
    // buzilgan yozuv — qaytadan quriladi
  }
  cache = seed();
  persist();
  return cache;
}

export function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
  } catch {
    // joy tugagan (katta rasm data URL) — faqat shu sessiyada qoladi
  }
}

export function resetDb() {
  cache = seed();
  persist();
}

// ---------- umumiy amallar ----------

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Tarmoq kechikishini taqlid qiladi (yuklanish holatlari ko'rinishi uchun) */
export function delay<T>(value: T, ms = 250 + Math.random() * 250): Promise<T> {
  const copy = structuredClone(value);
  return new Promise((resolve) => setTimeout(() => resolve(copy), ms));
}

export function paginate<T>(list: T[], page: number, size: number) {
  return { items: list.slice(page * size, (page + 1) * size), total: list.length };
}

export const contains = (hay: string, q?: string) => !q || hay.toLowerCase().includes(q.trim().toLowerCase());

// ---------- ko'rinishga aylantirish (Vm) ----------

export function productVm(p: DbProduct): Product {
  return { ...p, purchasesCount: db().purchases.filter((x) => x.productId === p.id).length };
}

export function userVm(u: DbUser): User {
  const d = db();
  const { password: _password, ...rest } = u;
  void _password;
  return {
    ...rest,
    purchasesCount: d.purchases.filter((x) => x.userId === u.id).length,
    ordersCount: d.orders.filter((x) => x.userId === u.id).length,
  };
}

function mainImage(p: DbProduct | undefined) {
  if (!p) return null;
  return (p.images.find((i) => i.isMain) ?? p.images[0])?.path ?? null;
}

export function orderVm(o: DbOrder): Order {
  const d = db();
  const user = d.users.find((u) => u.id === o.userId);
  const items: OrderItem[] = o.items.map((it) => {
    const p = d.products.find((x) => x.id === it.productId);
    return { productId: it.productId, productName: p?.name.uz ?? "O'chirilgan lekalo", image: mainImage(p), price: it.price };
  });
  return { ...o, items, userName: user?.fullName ?? "—", userPhone: user?.phoneNumber ?? "" };
}

export function purchaseVm(x: DbPurchase): Purchase {
  const d = db();
  const user = d.users.find((u) => u.id === x.userId);
  const p = d.products.find((pr) => pr.id === x.productId);
  return {
    ...x,
    userName: user?.fullName ?? "—",
    userPhone: user?.phoneNumber ?? "",
    productName: p?.name.uz ?? "O'chirilgan lekalo",
    productImage: mainImage(p),
  };
}
