/**
 * .NET backend (DS.Domain) jadvallariga mos tiplar. JSON camelCase, id'lar Guid (string).
 * Tarjimalar `...Translate` jadvallaridan: { uz, "uz-Cyrl", ru, en }.
 */
import type { Lang, LocalizedText } from "@/i18n/types";

export type { Lang };
export type Translations = LocalizedText;

export type RoleName = "SuperAdmin" | "Operator" | "Customer";
export const ADMIN_ROLES: RoleName[] = ["SuperAdmin", "Operator"];

export interface User {
  id: string;
  phoneNumber: string; // 998XXXXXXXXX (Identity UserName)
  fullName: string;
  role: RoleName;
  isActive: boolean;
  preferredLanguage: Lang;
  createdAt: string;
  purchasesCount: number;
  ordersCount: number;
}

export type GenderSlug = "female" | "male" | "kids";
export type SeasonSlug = "winter" | "spring" | "summer" | "autumn";

/** Seed bilan yoziladi, admin o'zgartirmaydi */
export interface Gender {
  id: string;
  slug: GenderSlug;
  name: Translations;
}

/** Seed bilan yoziladi, admin o'zgartirmaydi */
export interface Season {
  id: string;
  slug: SeasonSlug;
  name: Translations;
}

export interface AgeCategory {
  id: string;
  genderId: string;
  name: Translations;
  minAgeMonths: number;
  maxAgeMonths: number;
  sortOrder: number;
  isActive: boolean;
  productsCount: number;
}

export interface AgeCategoryInput {
  genderId: string;
  name: Translations;
  minAgeMonths: number;
  maxAgeMonths: number;
  sortOrder: number;
  isActive: boolean;
}

export interface ClothingType {
  id: string;
  slug: string;
  name: Translations;
  productsCount: number;
}

export interface ClothingTypeInput {
  slug: string;
  name: Translations;
}

/** Ochiq rasm (saytda hammaga ko'rinadi) */
export interface ProductImage {
  id: string;
  path: string;
  isMain: boolean;
  sortOrder: number;
}

export type ProductFileType = "Pdf" | "Image";

/** Yopiq fayl (to'liq lekalo) — faqat Purchase orqali yuklanadi */
export interface ProductFile {
  id: string;
  originalName: string;
  fileType: ProductFileType;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface Product {
  id: string;
  slug: string;
  name: Translations;
  description: Translations;
  price: number; // 0 = tekin
  sizeRange: string;
  isActive: boolean;
  viewsCount: number;
  ageCategoryId: string;
  clothingTypeId: string;
  seasonIds: string[];
  images: ProductImage[];
  files: ProductFile[];
  purchasesCount: number;
  createdAt: string;
  updatedAt: string | null;
  /** Live ro'yxatda backend hisoblab beradi (u yerda tarjima lug'ati to'liq kelmaydi) */
  missingLangs?: Lang[];
}

export interface ProductInput {
  slug: string;
  name: Translations;
  description: Translations;
  price: number;
  sizeRange: string;
  isActive: boolean;
  ageCategoryId: string;
  clothingTypeId: string;
  seasonIds: string[];
}

export type OrderStatus = "Pending" | "Paid" | "Cancelled" | "Failed";

export interface OrderItem {
  productId: string;
  productName: string;
  image: string | null;
  price: number;
}

export interface Order {
  id: string;
  number: number; // sequence order_numbers, 1001 dan
  userId: string;
  userName: string;
  userPhone: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  paidAt: string | null;
}

export type PurchaseSource = "Free" | "Order" | "AdminGrant";

export interface Purchase {
  id: string;
  userId: string;
  userName: string;
  userPhone: string;
  productId: string;
  productName: string;
  productImage: string | null;
  source: PurchaseSource;
  orderNumber: number | null;
  createdAt: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
}

export interface PageQuery {
  page: number; // 0 dan
  size: number;
  q?: string;
}
