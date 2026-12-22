/** Rejimga qarab: backend (live/) yoki brauzerdagi demo baza (mock/) */
import { referencesApi as demo } from "./mock/references";
import { referencesApi as live } from "./live/references";
import { choose } from "./mode";

export const referencesApi = choose(demo, live);
