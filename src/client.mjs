import crypto from "node:crypto";

const TERMINAL_STATUSES = new Set(["completed", "succeeded", "failed", "canceled", "cancelled", "expired"]);
const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);
export const DEFAULT_BASE_URL = "https://api.ainestracloud.com";
export const CLIENT_VERSION = "1.4.0";

export function validateHttpsBaseUrl(rawUrl) {
  const clean = String(rawUrl || DEFAULT_BASE_URL).trim();
  if (!clean || /\s/.test(clean)) {
    throw new Error("Invalid AINESTRA_BASE_URL: must be a valid https:// URL without whitespace.");
  }
  let parsed;
  try {
    parsed = new URL(clean);
  } catch {
    throw new Error(`Invalid AINESTRA_BASE_URL: malformed URL '${clean}'.`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error(`Invalid AINESTRA_BASE_URL: only https:// is permitted (got '${parsed.protocol}').`);
  }
  if (parsed.username || parsed.password) {
    throw new Error("Invalid AINESTRA_BASE_URL: embedded URL credentials are not permitted.");
  }
  return clean.replace(/\/+$/, "");
}

export function validateHttpsMediaUrl(rawUrl, fieldName = "image_url") {
  const clean = String(rawUrl || "").trim();
  if (!clean || /\s/.test(clean)) {
    throw new Error(`Invalid ${fieldName}: must be a valid public https:// URL.`);
  }
  let parsed;
  try {
    parsed = new URL(clean);
  } catch {
    throw new Error(`Invalid ${fieldName}: malformed URL.`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error(`Invalid ${fieldName}: only https:// URLs are permitted.`);
  }
  if (parsed.username || parsed.password) {
    throw new Error(`Invalid ${fieldName}: embedded URL credentials are not permitted.`);
  }
  return parsed.toString();
}

export function validateRelativePollPath(rawPath) {
  const clean = String(rawPath || "").trim();
  if (!clean.startsWith("/") || clean.startsWith("//") || clean.includes("://") || /[\r\n\s]/.test(clean)) {
    throw new Error(`Refusing unsafe poll_url '${clean}': must be a relative API path starting with '/'.`);
  }
  return clean;
}

function parseRetryAfterMs(headers, attempt) {
  const raw = headers && typeof headers.get === "function" ? headers.get("retry-after") : headers?.["retry-after"];
  if (raw !== undefined && raw !== null) {
    const secs = Number(raw);
    if (Number.isFinite(secs) && secs >= 0) {
      return Math.min(Math.round(secs * 1000), 5000);
    }
  }
  return Math.min(500 * 2 ** attempt, 4000);
}

export class AinestraClient {
  constructor({
    apiKey,
    baseUrl = DEFAULT_BASE_URL,
    fetchImpl = globalThis.fetch,
    sleepFn = (ms) => new Promise((r) => setTimeout(r, ms)),
    maxRetries = 2,
  } = {}) {
    this.apiKey = (apiKey || "").trim();
    this.baseUrl = validateHttpsBaseUrl(baseUrl);
    this.fetchImpl = fetchImpl;
    this.sleepFn = sleepFn;
    this.maxRetries = Math.max(0, Math.min(Number(maxRetries) || 0, 5));
  }

  requireKey() {
    if (!this.apiKey) {
      throw new Error(
        "AINESTRA_API_KEY is not set. Create an API key at https://api.ainestracloud.com/home?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp and set AINESTRA_API_KEY."
      );
    }
  }

  async request(method, path, { body, idempotencyPrefix, maxCostUsd, requireAuth = true } = {}) {
    const safePath = validateRelativePollPath(path);
    const upperMethod = String(method || "GET").toUpperCase();
    const headers = {
      Accept: "application/json",
      "User-Agent": `ainestra-multimodal-mcp/${CLIENT_VERSION} (+https://ainestracloud.com)`,
    };
    if (requireAuth) {
      this.requireKey();
      headers.Authorization = `Bearer ${this.apiKey}`;
    }
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (idempotencyPrefix) {
      headers["Idempotency-Key"] = `${idempotencyPrefix}-${crypto.randomUUID().slice(0, 12)}`;
    }
    if (maxCostUsd !== undefined && maxCostUsd !== null) {
      const n = Number(maxCostUsd);
      if (!Number.isFinite(n) || n <= 0) {
        throw new Error("Invalid max_cost_usd: must be a positive number.");
      }
      headers["X-Max-Cost"] = String(n);
    }

    const canRetry = upperMethod === "GET" || Boolean(headers["Idempotency-Key"]);
    const maxAttempts = canRetry ? this.maxRetries + 1 : 1;

    for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
      const resp = await this.fetchImpl(`${this.baseUrl}${safePath}`, {
        method: upperMethod,
        headers,
        redirect: "error",
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      const text = await resp.text();
      let parsed;
      try {
        parsed = text ? JSON.parse(text) : {};
      } catch {
        parsed = { raw: text };
      }
      if (resp.ok) {
        return parsed;
      }
      if (attempt + 1 < maxAttempts && RETRYABLE_STATUSES.has(resp.status)) {
        await this.sleepFn(parseRetryAfterMs(resp.headers, attempt));
        continue;
      }
      const msg = parsed?.error?.message || parsed?.message || text.slice(0, 300) || `HTTP ${resp.status}`;
      throw new Error(`Ainestra API ${resp.status} on ${upperMethod} ${safePath}: ${msg}`);
    }
    throw new Error(`Ainestra API request exhausted retries on ${upperMethod} ${safePath}`);
  }

  async pollUntilDone(pollPath, { timeoutSec = 300, intervalSec = 4 } = {}) {
    const safePollPath = validateRelativePollPath(pollPath);
    const deadline = Date.now() + Math.max(5, Math.min(timeoutSec, 900)) * 1000;
    const stepMs = Math.max(1, Math.min(intervalSec, 30)) * 1000;
    while (true) {
      const data = await this.request("GET", safePollPath);
      const st = String(data?.status || data?.data?.status || "").toLowerCase();
      if (TERMINAL_STATUSES.has(st)) {
        return data;
      }
      if (Date.now() >= deadline) {
        return { timed_out: true, poll_path: safePollPath, last_response: data };
      }
      await this.sleepFn(stepMs);
    }
  }
}
