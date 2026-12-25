import crypto from "node:crypto";

const TERMINAL_STATUSES = new Set(["completed", "succeeded", "failed", "canceled", "cancelled", "expired"]);

export class AinestraClient {
  constructor({ apiKey, baseUrl = "https://api.ainestracloud.com", fetchImpl = globalThis.fetch } = {}) {
    this.apiKey = (apiKey || "").trim();
    this.baseUrl = baseUrl.replace(/\/+$/, "");
    this.fetchImpl = fetchImpl;
  }

  requireKey() {
    if (!this.apiKey) {
      throw new Error(
        "AINESTRA_API_KEY is not set. Create an API key at https://api.ainestracloud.com/home?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp and set AINESTRA_API_KEY."
      );
    }
  }

  async request(method, path, { body, idempotencyPrefix, requireAuth = true } = {}) {
    const headers = {
      Accept: "application/json",
      "User-Agent": "ainestra-multimodal-mcp/1.2.1 (+https://ainestracloud.com)",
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
    const resp = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    const text = await resp.text();
    let parsed;
    try {
      parsed = text ? JSON.parse(text) : {};
    } catch {
      parsed = { raw: text };
    }
    if (!resp.ok) {
      const msg = parsed?.error?.message || parsed?.message || text.slice(0, 300) || `HTTP ${resp.status}`;
      throw new Error(`Ainestra API ${resp.status} on ${method} ${path}: ${msg}`);
    }
    return parsed;
  }

  async pollUntilDone(pollPath, { timeoutSec = 300, intervalSec = 4 } = {}) {
    const deadline = Date.now() + Math.max(5, Math.min(timeoutSec, 900)) * 1000;
    const stepMs = Math.max(1, Math.min(intervalSec, 30)) * 1000;
    while (true) {
      const data = await this.request("GET", pollPath);
      const st = String(data?.status || data?.data?.status || "").toLowerCase();
      if (TERMINAL_STATUSES.has(st)) {
        return data;
      }
      if (Date.now() >= deadline) {
        return { timed_out: true, poll_path: pollPath, last_response: data };
      }
      await new Promise((r) => setTimeout(r, stepMs));
    }
  }
}
