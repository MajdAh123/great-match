import { api } from "./client";
import type { ApiResponse } from "./types";
import { setToken, clearToken } from "./client";

type LoginReq = { email: string; password: string };
type RegisterReq = { email: string; password: string; room_id: number };

type AuthData = {
  token: string;
  user?: any;
};

export async function login(payload: LoginReq) {
  const res = await api<ApiResponse<AuthData>>("/login", { method: "POST", body: payload });
  if (res.success && res.data?.token) setToken(res.data.token);
  return res;
}

export async function register(payload: RegisterReq) {
  const res = await api<ApiResponse<AuthData>>("/register", { method: "POST", body: payload });
  if (res.success && res.data?.token) setToken(res.data.token);
  return res;
}

export function logout() {
  clearToken();
}
