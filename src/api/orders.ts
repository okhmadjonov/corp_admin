/** Rejimga qarab: backend (live/) yoki brauzerdagi demo baza (mock/) */
import { ordersApi as demo } from "./mock/orders";
import { ordersApi as live } from "./live/orders";
import { choose } from "./mode";

export type { OrderQuery } from "./mock/orders";

export const ordersApi = choose(demo, live);
