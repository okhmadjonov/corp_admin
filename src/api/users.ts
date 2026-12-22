/** Rejimga qarab: backend (live/) yoki brauzerdagi demo baza (mock/) */
import { usersApi as demo } from "./mock/users";
import { usersApi as live } from "./live/users";
import { choose } from "./mode";

export type { UserQuery, UserCreateInput, UserUpdateInput } from "./mock/users";

export const usersApi = choose(demo, live);
