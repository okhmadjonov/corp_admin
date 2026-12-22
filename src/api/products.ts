/** Rejimga qarab: backend (live/) yoki brauzerdagi demo baza (mock/) */
import { productsApi as demo } from "./mock/products";
import { productsApi as live } from "./live/products";
import { choose } from "./mode";

export type { ProductQuery } from "./mock/products";

export const productsApi = choose(demo, live);
