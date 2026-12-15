const IS_BROWSER = typeof globalThis.window !== "undefined";

export const API_CONFIG = Object.freeze({
  mode: IS_BROWSER ? "api" : "mock",
  baseUrl: IS_BROWSER ? "https://game-rec-u2.vercel.app" : "",
  timeoutMs: 8000,
  allowMockFallback: true
});

const STORAGE_KEY = "adn-del-jugador:results";
const mockResults = [];

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `mock-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readStoredResults() {
  try {
    const storage = globalThis.window?.localStorage;
    if (!storage) return [...mockResults];
    const stored = storage.getItem(STORAGE_KEY);
    if (stored === null) return [...mockResults];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [...mockResults];
  } catch {
    return [...mockResults];
  }
}

function storeResult(record) {
  const previousResults = readStoredResults();
  mockResults.splice(0, mockResults.length, ...previousResults);
  mockResults.unshift(record);
  try {
    globalThis.window?.localStorage?.setItem(STORAGE_KEY, JSON.stringify(mockResults));
  } catch (error) {
    console.warn("No se pudo persistir el resultado mock en este navegador.", error);
  }
}

async function mockRequest(path, options = {}) {
  const pathname = path.split("?")[0];
  if (pathname === "/api/sessions" && options.method === "POST") {
    return { sessionId: makeId(), mode: "mock", createdAt: new Date().toISOString() };
  }
  if (pathname === "/api/results" && options.method === "POST") {
    const result = JSON.parse(options.body);
    const record = {
      id: makeId(),
      ...result,
      createdAt: new Date().toISOString()
    };
    storeResult(record);
    return record;
  }
  if (pathname === "/api/rankings" && options.method === "GET") {
    const limit = Number(new URLSearchParams(path.split("?")[1] ?? "").get("limit") ?? 10);
    return {
      items: readStoredResults().slice(0, Math.max(1, Math.min(100, limit))),
      mode: "mock"
    };
  }
  throw new Error(`Ruta mock no implementada: ${options.method ?? "GET"} ${path}`);
}

async function apiRequest(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs);
  try {
    const response = await fetch(new URL(path, API_CONFIG.baseUrl), {
      ...options,
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers
      }
    });
    if (!response.ok) {
      throw new Error(`API respondió ${response.status} ${response.statusText}.`);
    }
    return response.status === 204 ? null : response.json();
  } finally {
    clearTimeout(timeout);
  }
}

async function request(path, options = {}) {
  if (API_CONFIG.mode !== "api") return mockRequest(path, options);
  try {
    return await apiRequest(path, options);
  } catch (error) {
    if (!API_CONFIG.allowMockFallback) throw error;
    console.warn(`API no disponible; se utilizará el modo mock para ${path}.`, error);
    return mockRequest(path, options);
  }
}

export function createSession() {
  return request("/api/sessions", { method: "POST", body: JSON.stringify({ client: "adn-del-jugador" }) });
}

export function saveResult(result) {
  return request("/api/results", { method: "POST", body: JSON.stringify(result) });
}

export function getRanking(limit = 10) {
  const numericLimit = Number(limit);
  const requestedLimit = Number.isFinite(numericLimit) ? Math.trunc(numericLimit) : 10;
  const safeLimit = Math.max(1, Math.min(100, requestedLimit));
  return request(`/api/rankings?limit=${safeLimit}`, { method: "GET" });
}
