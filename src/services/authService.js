import { apiClient } from "./apiClient";

/** POST /auth/login (public) — body { email, password }; returns token/user data. */
export function login(payload) {
  return apiClient.post("/auth/login", payload);
}

/** GET /auth/me (Bearer) — returns { user }. */
export function getMe() {
  return apiClient.get("/auth/me");
}

/** POST /auth/logout (Bearer). */
export function logout() {
  return apiClient.post("/auth/logout");
}

export default { login, getMe, logout };
