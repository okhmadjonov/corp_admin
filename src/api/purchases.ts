/** Rejimga qarab: backend (live/) yoki brauzerdagi demo baza (mock/) */
import { purchasesApi as demo } from "./mock/purchases";
import { purchasesApi as live } from "./live/purchases";
import { choose } from "./mode";

export type { PurchaseQuery } from "./mock/purchases";

export const purchasesApi = choose(demo, live);
