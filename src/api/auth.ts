/** Rejimga qarab: backend (live/) yoki brauzerdagi demo baza (mock/) */
import { authApi as demo } from "./mock/auth";
import { authApi as live } from "./live/auth";
import { choose } from "./mode";

export const authApi = choose(demo, live);
