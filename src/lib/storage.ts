export const TOKEN_KEY = "user_token";
export const ROOM_KEY = "room_id";

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getRoomId() {
  if (typeof window === "undefined") return null;
  const v = localStorage.getItem(ROOM_KEY);
  return v ? Number(v) : null;
}

export function setRoomId(roomId: number) {
  localStorage.setItem(ROOM_KEY, String(roomId));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(ROOM_KEY);
}
