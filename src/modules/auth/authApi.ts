import { apiFetch } from "@/lib/apiClient";

export type LoginResponse = {
  success: boolean;
  room_id: number;
  room_name:string;
  teams: any[];
  user_token: string;
};

export async function login(email: string, password: string) {
  // 👇 adjust endpoint based on your Postman collection
  return apiFetch<LoginResponse>("/login", {
    method: "POST",
    body: { email, password },
  });
}

// OPTIONAL: if backend has endpoint to set teams
export async function setTeams(token: string, roomId: number, team1: string, team2: string) {
  // 👇 adjust endpoint + payload to match your backend
  return apiFetch<any>("/teams", {
    method: "POST",
    token,
    body: { teams:  [team1, team2] },
  });
}
