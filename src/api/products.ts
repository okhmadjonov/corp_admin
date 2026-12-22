/**
 * Lekalolar. Backend'da:
 * GET /api/v1/products?search&genderId&clothingTypeId&price&isActive&page&size
 * GET|POST|PUT|DELETE /api/v1/products/{id}  (DELETE = soft delete)
 * POST /products/{id}/images, PUT /images/{imageId}/main, DELETE /images/{imageId}
 * POST /products/{id}/files (yopiq), DELETE /files/{fileId}
 */
import type { Paged, PageQuery, Product, ProductFile, ProductImage, ProductInput } from "@/types/domain";
import { ApiError, contains, db, delay, newId, paginate, persist, productVm, type DbProduct } from "./mock/db";

export interface ProductQuery extends PageQuery {
  genderId?: string;
  clothingTypeId?: string;
  price?: "free" | "paid";
  status?: "active" | "inactive";
}

function find(id: string): DbProduct {
  const p = db().products.find((x) => x.id === id);
  if (!p) throw new ApiError(404, "Lekalo topilmadi");
  return p;
}

function touch(p: DbProduct) {
  p.updatedAt = new Date().toISOString();
  persist();
}

function checkSlug(slug: string, exceptId?: string) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new ApiError(400, "Slug faqat lotin kichik harf, raqam va \"-\" dan iborat bo'lsin");
  if (db().products.some((p) => p.slug === slug && p.id !== exceptId)) throw new ApiError(409, `"${slug}" slug boshqa lekaloda bor`);
}

/** Demo: brauzerdagi faylni ko'rsatish uchun manzil (kichik rasm data URL, kattasi vaqtincha blob) */
function readImage(file: File): Promise<string> {
  if (file.size > 600_000) return Promise.resolve(URL.createObjectURL(file));
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new ApiError(400, "Faylni o'qib bo'lmadi"));
    r.readAsDataURL(file);
  });
}

export const productsApi = {
  list(q: ProductQuery): Promise<Paged<Product>> {
    const d = db();
    const genderAges = q.genderId ? new Set(d.ageCategories.filter((a) => a.genderId === q.genderId).map((a) => a.id)) : null;
    const rows = d.products
      .filter(
        (p) =>
          (contains(`${p.name.uz} ${p.name.ru} ${p.name.en} ${p.slug}`, q.q)) &&
          (!genderAges || genderAges.has(p.ageCategoryId)) &&
          (!q.clothingTypeId || p.clothingTypeId === q.clothingTypeId) &&
          (!q.price || (q.price === "free" ? p.price === 0 : p.price > 0)) &&
          (!q.status || p.isActive === (q.status === "active")),
      )
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const page = paginate(rows, q.page, q.size);
    return delay({ items: page.items.map(productVm), total: page.total });
  },

  /** Dashboard va tanlash oynalari uchun hammasi */
  all: (): Promise<Product[]> => delay(db().products.map(productVm), 200),

  get: async (id: string): Promise<Product> => delay(productVm(find(id))),

  async create(input: ProductInput): Promise<Product> {
    checkSlug(input.slug);
    const p: DbProduct = {
      id: newId(),
      ...input,
      viewsCount: 0,
      images: [],
      files: [],
      createdAt: new Date().toISOString(),
      updatedAt: null,
    };
    db().products.unshift(p);
    persist();
    return delay(productVm(p), 500);
  },

  async update(id: string, input: ProductInput): Promise<Product> {
    checkSlug(input.slug, id);
    const p = find(id);
    Object.assign(p, input);
    touch(p);
    return delay(productVm(p), 400);
  },

  async remove(id: string): Promise<void> {
    find(id);
    db().products = db().products.filter((p) => p.id !== id);
    persist();
    await delay(null, 400);
  },

  async addImage(id: string, file: File): Promise<ProductImage> {
    const p = find(id);
    if (p.images.length >= 4) throw new ApiError(400, "Ko'pi bilan 4 ta ochiq rasm");
    const img: ProductImage = {
      id: newId(),
      path: await readImage(file),
      isMain: p.images.length === 0,
      sortOrder: p.images.length,
    };
    p.images.push(img);
    touch(p);
    return delay(img, 500);
  },

  async setMainImage(id: string, imageId: string): Promise<void> {
    const p = find(id);
    p.images.forEach((i) => (i.isMain = i.id === imageId));
    touch(p);
    await delay(null);
  },

  async removeImage(id: string, imageId: string): Promise<void> {
    const p = find(id);
    const wasMain = p.images.find((i) => i.id === imageId)?.isMain;
    p.images = p.images.filter((i) => i.id !== imageId);
    if (wasMain && p.images[0]) p.images[0].isMain = true;
    touch(p);
    await delay(null);
  },

  async addFile(id: string, file: File): Promise<ProductFile> {
    const p = find(id);
    const isPdf = file.type === "application/pdf";
    const row: ProductFile = {
      id: newId(),
      originalName: file.name,
      fileType: isPdf ? "Pdf" : "Image",
      contentType: file.type,
      sizeBytes: file.size,
      createdAt: new Date().toISOString(),
    };
    p.files.push(row);
    touch(p);
    return delay(row, 600);
  },

  async removeFile(id: string, fileId: string): Promise<void> {
    const p = find(id);
    p.files = p.files.filter((f) => f.id !== fileId);
    touch(p);
    await delay(null);
  },
};
