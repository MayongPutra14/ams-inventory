// Single storage convention for the auth session (token + user).
const TOKEN_KEY = "ptams.auth.token";
const TOKEN_TYPE_KEY = "ptams.auth.tokenType";
const USER_KEY = "ptams.auth.user";

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getTokenType() {
  try {
    return localStorage.getItem(TOKEN_TYPE_KEY) || "Bearer";
  } catch {
    return "Bearer";
  }
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession({ token, tokenType, user }) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (tokenType) localStorage.setItem(TOKEN_TYPE_KEY, tokenType);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // Storage unavailable (private mode); in-memory state still applies.
  }
}

export function clearAuthSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(TOKEN_TYPE_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    // Ignore storage failures during session teardown.
  }
}
