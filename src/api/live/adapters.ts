/** Backend Vm'larini admin panel tiplariga aylantirish */
import { LANGS, type Lang } from "@/i18n/types";
import type { Order, OrderStatus, Product, ProductFile, ProductImage, Purchase, PurchaseSource, RoleName, Translations, User } from "@/types/domain";
import { fileUrl } from "../mode";

export interface PagedDto<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
}

export const dict = (d?: Partial<Record<string, string>> | null): Translations =>
  Object.fromEntries(LANGS.map((l) => [l, d?.[l] ?? ""])) as Translations;

/** 0 dan boshlanadigan sahifa (UI) → 1 dan (backend) */
export const pageParams = (q: { page: number; size: number; q?: string }) => ({ page: q.page + 1, size: q.size, search: q.q || undefined });

export interface UserDto {
  id: string;
  phoneNumber: string | null;
  fullName: string;
  role: RoleName;
  isActive: boolean;
  preferredLanguage: string | null;
  ordersCount?: number;
  purchasesCount?: number;
  createdAt: string;
}

export const toUser = (u: UserDto): User => ({
  id: u.id,
  phoneNumber: u.phoneNumber ?? "",
  fullName: u.fullName,
  role: u.role,
  isActive: u.isActive,
  preferredLanguage: (LANGS.includes(u.preferredLanguage as Lang) ? u.preferredLanguage : "uz") as Lang,
  createdAt: u.createdAt,
  ordersCount: u.ordersCount ?? 0,
  purchasesCount: u.purchasesCount ?? 0,
});

export interface ImageDto {
  id: string;
  url: string | null;
  thumbnailUrl: string | null;
  isMain: boolean;
  sortOrder: number;
}

export const toImage = (i: ImageDto): ProductImage => ({ id: i.id, path: fileUrl(i.url) ?? "", isMain: i.isMain, sortOrder: i.sortOrder });

export type FileDto = ProductFile & { sortOrder: number };

export interface ProductDto {
  id: string;
  slug: string;
  name: Record<string, string>;
  description: Record<string, string>;
  price: number;
  sizeRange: string | null;
  isActive: boolean;
  viewsCount: number;
  ageCategoryId: string;
  clothingTypeId: string;
  seasonIds: string[];
  images: ImageDto[];
  files: FileDto[];
  purchasesCount: number;
  createdAt: string;
  updatedAt: string | null;
}

export const toProduct = (p: ProductDto): Product => ({
  id: p.id,
  slug: p.slug,
  name: dict(p.name),
  description: dict(p.description),
  price: p.price,
  sizeRange: p.sizeRange ?? "",
  isActive: p.isActive,
  viewsCount: p.viewsCount,
  ageCategoryId: p.ageCategoryId,
  clothingTypeId: p.clothingTypeId,
  seasonIds: p.seasonIds,
  images: p.images.map(toImage),
  files: p.files.map(({ sortOrder: _s, ...f }) => (void _s, f)),
  purchasesCount: p.purchasesCount ?? 0,
  createdAt: p.createdAt,
  updatedAt: p.updatedAt,
});

export interface ProductListItemDto {
  id: string;
  slug: string;
  name: string;
  price: number;
  sizeRange: string | null;
  isActive: boolean;
  viewsCount: number;
  ageCategoryId: string;
  clothingTypeId: string;
  thumbnailUrl: string | null;
  imagesCount: number;
  filesCount: number;
  purchasesCount: number;
  missingLanguages: Lang[];
  createdAt: string;
}

/**
 * Ro'yxat qatori: backend nomni faqat bitta tilda, rasm/fayllarni soni bilan beradi.
 * Jadval va dashboard faqat asosiy rasm, sonlar va yetishmayotgan tillarni ishlatadi.
 */
export const listItemToProduct = (i: ProductListItemDto): Product => ({
  id: i.id,
  slug: i.slug,
  name: { ...dict(null), uz: i.name },
  description: dict(null),
  price: i.price,
  sizeRange: i.sizeRange ?? "",
  isActive: i.isActive,
  viewsCount: i.viewsCount,
  ageCategoryId: i.ageCategoryId,
  clothingTypeId: i.clothingTypeId,
  seasonIds: [],
  images: Array.from({ length: i.imagesCount }, (_, n) => ({
    id: `${i.id}-img-${n}`,
    path: n === 0 ? (fileUrl(i.thumbnailUrl) ?? "") : "",
    isMain: n === 0,
    sortOrder: n,
  })),
  files: Array.from({ length: i.filesCount }, (_, n) => ({
    id: `${i.id}-file-${n}`,
    originalName: "",
    fileType: "Pdf" as const,
    contentType: "",
    sizeBytes: 0,
    createdAt: i.createdAt,
  })),
  purchasesCount: i.purchasesCount,
  createdAt: i.createdAt,
  updatedAt: null,
  missingLangs: i.missingLanguages,
});

interface UserRefDto {
  id: string;
  phoneNumber: string | null;
  fullName: string;
}

export interface OrderDto {
  id: string;
  number: number;
  status: OrderStatus;
  totalAmount: number;
  items: { productId: string; productName: string; price: number; thumbnailUrl: string | null }[];
  createdAt: string;
  paidAt: string | null;
  user: UserRefDto | null;
}

export const toOrder = (o: OrderDto): Order => ({
  id: o.id,
  number: o.number,
  userId: o.user?.id ?? "",
  userName: o.user?.fullName ?? "—",
  userPhone: o.user?.phoneNumber ?? "",
  items: o.items.map((i) => ({ productId: i.productId, productName: i.productName, image: fileUrl(i.thumbnailUrl), price: i.price })),
  total: o.totalAmount,
  status: o.status,
  createdAt: o.createdAt,
  paidAt: o.paidAt,
});

export interface PurchaseDto {
  id: string;
  user: UserRefDto | null;
  productId: string;
  productName: string;
  thumbnailUrl: string | null;
  source: PurchaseSource;
  orderNumber: number | null;
  createdAt: string;
}

export const toPurchase = (p: PurchaseDto): Purchase => ({
  id: p.id,
  userId: p.user?.id ?? "",
  userName: p.user?.fullName ?? "—",
  userPhone: p.user?.phoneNumber ?? "",
  productId: p.productId,
  productName: p.productName || "O'chirilgan lekalo",
  productImage: fileUrl(p.thumbnailUrl),
  source: p.source,
  orderNumber: p.orderNumber,
  createdAt: p.createdAt,
});
