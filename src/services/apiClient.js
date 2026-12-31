import axios from "axios";
import { clearAuthSession, getAuthToken } from "@/utils/authSession";

// Documented base URL (docs/integration/api-documentation-v1.md); overridable via env.
// Accepts VITE_API_BASE_URL with or without the "/api/v1" suffix (never doubled).
function resolveBaseUrl(rawValue) {
  const trimmed = (rawValue || "").trim().replace(/\/+$/, "");
  if (!trimmed) return "/api/v1";
  return trimmed.endsWith("/api/v1") ? trimmed : `${trimmed}/api/v1`;
}

export const API_BASE_URL = resolveBaseUrl(import.meta.env.VITE_API_BASE_URL);

/** Normalized API error carrying envelope fields plus the HTTP status. */
export class ApiError extends Error {
  constructor({ message, status = "error", code = null, errors, httpStatus = null }) {
    super(message || "Terjadi kesalahan. Silakan coba lagi.");
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
    this.httpStatus = httpStatus;
    this.statusCode = httpStatus;
  }
}

function handleUnauthorized() {
  clearAuthSession();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.assign("/login");
  }
}

function toApiError(error) {
  const response = error?.response;
  const httpStatus = response?.status ?? null;
  const envelope = response?.data;
  const isEnvelope = envelope && typeof envelope === "object" && "status" in envelope;

  if (isEnvelope) {
    return new ApiError({
      message: envelope.message,
      status: envelope.status,
      code: envelope.data?.code ?? null,
      errors: envelope.data?.errors,
      httpStatus,
    });
  }

  if (!response) {
    return new ApiError({
      message: "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.",
      code: "NETWORK_ERROR",
      httpStatus,
    });
  }

  return new ApiError({ message: error?.message, httpStatus });
}

/** Shared axios instance. Only service modules may use this client. */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalize the { status, message, data } envelope on success.
apiClient.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body === "object" && "status" in body && "data" in body) {
      return { ...body, httpStatus: response.status };
    }
    return { status: "success", message: "", data: body ?? null, httpStatus: response.status };
  },
  (error) => {
    const apiError = toApiError(error);
    if (apiError.httpStatus === 401) handleUnauthorized();
    return Promise.reject(apiError);
  },
);

function parseDispositionFilename(disposition, fallback) {
  if (!disposition) return fallback;
  const match = disposition.match(/filename\*=(?:UTF-8''|")?([^";]+)"?/i) ?? disposition.match(/filename="([^"]+)"/i);
  if (!match) return fallback;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return match[1];
  }
}

/**
 * Safe binary download (PDF/XLSX): verifies the response and Content-Type,
 * parses JSON error envelopes, and honors Content-Disposition filenames.
 */
export async function downloadBinary(path, { params, fallbackFilename = "unduhan" } = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== "") query.append(key, String(value));
  }
  const url = `${API_BASE_URL}${path}${query.toString() ? `?${query}` : ""}`;

  const token = getAuthToken();
  let response;
  try {
    response = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch {
    throw new ApiError({
      message: "Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.",
      code: "NETWORK_ERROR",
    });
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");

  if (!response.ok || isJson) {
    let envelope = null;
    try {
      envelope = await response.json();
    } catch {
      envelope = null;
    }
    const apiError = new ApiError({
      message: envelope?.message || "Gagal mengunduh file. Silakan coba lagi.",
      status: envelope?.status ?? "error",
      code: envelope?.data?.code ?? null,
      errors: envelope?.data?.errors,
      httpStatus: response.status,
    });
    if (response.status === 401) handleUnauthorized();
    throw apiError;
  }

  const blob = await response.blob();
  const filename = parseDispositionFilename(response.headers.get("content-disposition"), fallbackFilename);
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);

  return { filename, size: blob.size };
}

export default apiClient;
