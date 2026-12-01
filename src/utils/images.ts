import type { Clothes } from "@/types/clothes";
import type { Pattern } from "@/types/patterns";
import { mediaUrl } from "./media";

/** Kiyimning asosiy rasmi (kichik WEBP nusxasi bo'lsa — o'sha) */
export function clothesMainImage(c: Clothes): string | undefined {
  const main = c.images.find((i) => i.is_main) ?? c.images[0];
  return main ? mediaUrl(main.thumb_url ?? main.url) : undefined;
}

/** Patternning asosiy preview rasmi */
export function patternPreview(p: Pattern): string | undefined {
  const images = p.files.filter((f) => f.kind === "preview" && f.file_type === "image");
  const main = images.find((f) => f.is_main) ?? images[0];
  return main ? mediaUrl(main.thumb_url ?? main.url) : undefined;
}
