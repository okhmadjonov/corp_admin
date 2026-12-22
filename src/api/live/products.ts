import { fetchAll, http } from "../http";
import type { productsApi as demo } from "../mock/products";
import type { ProductInput } from "@/types/domain";
import { listItemToProduct, pageParams, toImage, toProduct, type FileDto, type ImageDto, type PagedDto, type ProductDto, type ProductListItemDto } from "./adapters";

const body = (i: ProductInput) => ({
  slug: i.slug.trim() || null,
  name: i.name,
  description: i.description,
  price: i.price,
  sizeRange: i.sizeRange.trim() || null,
  isActive: i.isActive,
  ageCategoryId: i.ageCategoryId,
  clothingTypeId: i.clothingTypeId,
  seasonIds: i.seasonIds,
});

const form = (file: File) => {
  const f = new FormData();
  f.append("files", file);
  return f;
};

export const productsApi: typeof demo = {
  async list(q) {
    const { data } = await http.get<PagedDto<ProductListItemDto>>("/admin/products", {
      params: {
        ...pageParams(q),
        genderId: q.genderId,
        clothingTypeId: q.clothingTypeId,
        price: q.price,
        isActive: q.status ? q.status === "active" : undefined,
      },
    });
    return { items: data.items.map(listItemToProduct), total: data.total };
  },

  all: async () => (await fetchAll<ProductListItemDto>("/admin/products")).map(listItemToProduct),

  get: async (id) => toProduct((await http.get<ProductDto>(`/admin/products/${id}`)).data),
  create: async (input) => toProduct((await http.post<ProductDto>("/admin/products", body(input))).data),
  update: async (id, input) => toProduct((await http.put<ProductDto>(`/admin/products/${id}`, body(input))).data),
  remove: async (id) => {
    await http.delete(`/admin/products/${id}`);
  },

  async addImage(id, file) {
    const { data } = await http.post<ImageDto[]>(`/admin/products/${id}/images`, form(file));
    return toImage(data.reduce((a, b) => (b.sortOrder > a.sortOrder ? b : a)));
  },
  setMainImage: async (id, imageId) => {
    await http.put(`/admin/products/${id}/images/${imageId}/main`);
  },
  removeImage: async (id, imageId) => {
    await http.delete(`/admin/products/${id}/images/${imageId}`);
  },

  async addFile(id, file) {
    const { data } = await http.post<FileDto[]>(`/admin/products/${id}/files`, form(file));
    const { sortOrder: _s, ...latest } = data.reduce((a, b) => (b.sortOrder > a.sortOrder ? b : a));
    void _s;
    return latest;
  },
  removeFile: async (id, fileId) => {
    await http.delete(`/admin/products/${id}/files/${fileId}`);
  },
};
