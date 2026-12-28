import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { AinestraClient } from "../src/client.mjs";
import { handleJsonRpcMessage } from "../src/server.mjs";
import { TOOL_DEFINITIONS, sanitizePublicPricingPayload } from "../src/tools.mjs";

function makeMockClient(handler) {
  return new AinestraClient({
    apiKey: "sk-test-unit-only",
    baseUrl: "https://api.ainestracloud.com",
    fetchImpl: async (url, init) => {
      const res = await handler(url, init);
      return {
        ok: (res.status || 200) < 400,
        status: res.status || 200,
        text: async () => JSON.stringify(res.body ?? {}),
      };
    },
  });
}

test("MCP initialize negotiates 2025-03-26 / 2024-11-05 and tools/list exposes all 10 annotated tools", async () => {
  const client = makeMockClient(() => ({ body: {} }));
  const initResp = await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26" } },
    client
  );
  assert.equal(initResp.result.protocolVersion, "2025-03-26");
  assert.equal(initResp.result.serverInfo.name, "ainestra-multimodal-mcp");
  assert.equal(initResp.result.serverInfo.version, "1.4.0");

  const legacyInit = await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 11, method: "initialize", params: { protocolVersion: "2024-11-05" } },
    client
  );
  assert.equal(legacyInit.result.protocolVersion, "2024-11-05");

  const listResp = await handleJsonRpcMessage({ jsonrpc: "2.0", id: 2, method: "tools/list" }, client);
  assert.equal(listResp.result.tools.length, 10);
  assert.equal(listResp.result.tools.length, TOOL_DEFINITIONS.length);

  for (const tool of listResp.result.tools) {
    assert.ok(tool.annotations && typeof tool.annotations.title === "string" && tool.annotations.title.length > 0, `${tool.name} missing annotations.title`);
    for (const key of ["readOnlyHint", "destructiveHint", "idempotentHint", "openWorldHint"]) {
      assert.equal(typeof tool.annotations[key], "boolean", `${tool.name} missing boolean annotations.${key}`);
    }
    assert.equal(tool.inputSchema.additionalProperties, false, `${tool.name} must set additionalProperties: false`);
    for (const [propName, propSchema] of Object.entries(tool.inputSchema.properties || {})) {
      assert.ok(typeof propSchema.description === "string" && propSchema.description.length > 5, `${tool.name}.${propName} missing description`);
    }
  }
});

test("generate_video injects Idempotency-Key and calls /v1/videos", async () => {
  let seen = null;
  const client = makeMockClient((url, init) => {
    seen = { url, method: init.method, headers: init.headers, body: JSON.parse(init.body) };
    return { status: 202, body: { id: "vid_123", status: "queued" } };
  });
  const resp = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "generate_video",
        arguments: { model: "seedance-2.0-mini-720p", prompt: "Neon skyline", duration: 5 },
      },
    },
    client
  );
  assert.equal(seen.url, "https://api.ainestracloud.com/v1/videos");
  assert.equal(seen.method, "POST");
  assert.match(seen.headers["Idempotency-Key"], /^mcp-vid-[a-f0-9-]{12}$/);
  assert.equal(seen.body.model, "seedance-2.0-mini-720p");
  assert.equal(resp.result.isError, undefined);
  assert.match(resp.result.content[0].text, /vid_123/);
});

test("generate_image_async polls poll_url until terminal completed status", async () => {
  const calls = [];
  const client = makeMockClient((url, init) => {
    calls.push(`${init.method} ${url}`);
    if (url.endsWith("/v1/images/generations/async")) {
      return { status: 202, body: { id: "img_1", poll_url: "/v1/images/tasks/img_1" } };
    }
    return { status: 200, body: { id: "img_1", status: "completed", data: [{ url: "https://api.ainestracloud.com/async-images/img_1.png" }] } };
  });
  const resp = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 4,
      method: "tools/call",
      params: { name: "generate_image_async", arguments: { model: "gpt-image-2.6-sunburst", prompt: "Glass cube", wait: true } },
    },
    client
  );
  assert.deepEqual(calls, [
    "POST https://api.ainestracloud.com/v1/images/generations/async",
    "GET https://api.ainestracloud.com/v1/images/tasks/img_1",
  ]);
  assert.match(resp.result.content[0].text, /completed/);
});

test("missing API key returns clean MCP tool error without crashing", async () => {
  const client = new AinestraClient({ apiKey: "" });
  const resp = await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "list_models", arguments: {} } },
    client
  );
  assert.equal(resp.result.isError, true);
  assert.match(resp.result.content[0].text, /AINESTRA_API_KEY/);
});

test("music_action and threed_action hit exact secondary action endpoints", async () => {
  const urls = [];
  const client = makeMockClient((url) => {
    urls.push(url);
    return { status: 200, body: { ok: true } };
  });
  await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "music_action", arguments: { action: "stems", payload: { parent_task_id: "m1" } } } },
    client
  );
  await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 7, method: "tools/call", params: { name: "threed_action", arguments: { action: "retopology", payload: { parent_task_id: "t1" } } } },
    client
  );
  assert.deepEqual(urls, [
    "https://api.ainestracloud.com/v1/music/actions/stems",
    "https://api.ainestracloud.com/v1/3d/actions/retopology",
  ]);
});

test("get_public_pricing works without API key and strips internal group fields", async () => {
  let seenAuth = null;
  const client = new AinestraClient({
    apiKey: "",
    baseUrl: "https://api.ainestracloud.com",
    fetchImpl: async (url, init) => {
      seenAuth = init.headers.Authorization || null;
      return {
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            data: {
              currency: "CNY",
              gateway_factor: 0.2,
              price_catalog_updated_at: "2026-12-25T00:00:00Z",
              public_anchor_groups: ["internal-only"],
              models: [
                {
                  name: "deepseek-v4-pro",
                  provider: "OpenAI",
                  platform: "openai",
                  anchor_group: "internal-group",
                  available_groups: ["g1"],
                  source_usd_per_million: { input: 1.32, output: 3.96 },
                  official_cny_per_million: { input: 9.5, output: 28.5 },
                  gateway_cny_per_million: { input: 0.264, output: 0.792 },
                  savings_percent: 97.2,
                },
              ],
            },
          }),
      };
    },
  });
  const resp = await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 8, method: "tools/call", params: { name: "get_public_pricing", arguments: { provider: "openai" } } },
    client
  );
  assert.equal(seenAuth, null);
  assert.equal(resp.result.isError, undefined);
  const parsed = JSON.parse(resp.result.content[0].text);
  assert.equal(parsed.models.length, 1);
  assert.equal(parsed.models[0].name, "deepseek-v4-pro");
  assert.equal("anchor_group" in parsed.models[0], false);
  assert.equal("available_groups" in parsed.models[0], false);
  assert.equal("public_anchor_groups" in parsed, false);
  assert.equal(sanitizePublicPricingPayload({ data: { models: [] } }).models.length, 0);
});

test("server.json, manifest.json, and glama.json follow Official MCP Registry & MCPB v0.3 schema", () => {
  const srv = JSON.parse(fs.readFileSync(path.resolve("server.json"), "utf8"));
  assert.equal(srv.version, "1.4.0");
  assert.equal(srv.name, "io.github.AthrunChen/ainestra-multimodal-mcp");
  assert.ok(srv.description.length > 0 && srv.description.length <= 100);
  assert.equal(srv.packages[0].registryType, "mcpb");
  assert.equal(srv.packages[0].transport.type, "stdio");
  assert.equal(srv.packages[0].version, "1.4.0");
  assert.match(srv.packages[0].identifier, /^https:\/\/github\.com\/AthrunChen\/ainestra-multimodal-mcp\/releases\/download\/v1\.4\.0\/ainestra-multimodal-mcp\.mcpb$/);
  assert.match(srv.packages[0].fileSha256, /^[a-f0-9]{64}$/);
  assert.equal("registryBaseUrl" in srv.packages[0], false);
  const manifest = JSON.parse(fs.readFileSync(path.resolve("manifest.json"), "utf8"));
  assert.equal(manifest.manifest_version, "0.3");
  assert.equal(manifest.version, "1.4.0");
  assert.equal(manifest.server.entry_point, "bin/ainestra-mcp.mjs");
  assert.equal(manifest.tools.length, 10);
  const glama = JSON.parse(fs.readFileSync(path.resolve("glama.json"), "utf8"));
  assert.ok(Array.isArray(glama.maintainers) && glama.maintainers.includes("AthrunChen"));
});

test("v1.4.0 security & resilience: enforces HTTPS baseUrl/image_url/relative poll_url, X-Max-Cost, and idempotent 429 retry", async () => {
  assert.throws(() => new AinestraClient({ apiKey: "k", baseUrl: "http://api.ainestracloud.com" }), /https:\/\//i);
  assert.throws(() => new AinestraClient({ apiKey: "k", baseUrl: "file:///etc/passwd" }), /https:\/\//i);
  assert.throws(() => new AinestraClient({ apiKey: "k", baseUrl: "https://user:pass@api.ainestracloud.com" }), /credentials/i);

  const seenHeaders = [];
  let attempts = 0;
  const client = new AinestraClient({
    apiKey: "unit-test-token",
    baseUrl: "https://api.ainestracloud.com",
    sleepFn: async () => {},
    fetchImpl: async (url, init) => {
      attempts += 1;
      seenHeaders.push({ url, redirect: init.redirect, headers: { ...init.headers } });
      if (attempts === 1) {
        return { ok: false, status: 429, headers: new Headers({ "retry-after": "1" }), text: async () => '{"error":{"message":"rate limited"}}' };
      }
      return { ok: true, status: 202, headers: new Headers(), text: async () => JSON.stringify({ id: "mus_9", status: "queued" }) };
    },
  });

  const resp = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 99,
      method: "tools/call",
      params: {
        name: "generate_music",
        arguments: { model: "suno-v6", prompt: "noir synthwave", max_cost_usd: 0.75 },
      },
    },
    client
  );
  assert.equal(resp.result.isError, undefined);
  assert.equal(attempts, 2);
  assert.equal(seenHeaders[0].redirect, "error");
  assert.equal(seenHeaders[0].headers["X-Max-Cost"], "0.75");
  assert.equal(seenHeaders[0].headers["Idempotency-Key"], seenHeaders[1].headers["Idempotency-Key"]);

  const badImgResp = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 100,
      method: "tools/call",
      params: { name: "generate_3d", arguments: { model: "hitem3d-v2-image-to-3d", image_url: "http://127.0.0.1/internal.png" } },
    },
    client
  );
  assert.equal(badImgResp.result.isError, true);
  assert.match(badImgResp.result.content[0].text, /https:\/\//i);

  const badPollClient = makeMockClient(() => ({ status: 202, body: { id: "img_x", poll_url: "https://evil.example.com/steal" } }));
  const badPollResp = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 101,
      method: "tools/call",
      params: { name: "generate_image_async", arguments: { model: "gpt-image-2.6-sunburst", prompt: "cube", wait: true } },
    },
    badPollClient
  );
  assert.equal(badPollResp.result.isError, true);
  assert.match(badPollResp.result.content[0].text, /unsafe poll_url/i);
});

test("MCP prompts/list and prompts/get expose 3 budget-guarded multimodal studio workflows", async () => {
  const client = makeMockClient(() => ({ body: {} }));
  const initResp = await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 200, method: "initialize", params: { protocolVersion: "2025-03-26" } },
    client
  );
  assert.ok(initResp.result.capabilities.prompts && typeof initResp.result.capabilities.prompts === "object");

  const listResp = await handleJsonRpcMessage({ jsonrpc: "2.0", id: 201, method: "prompts/list" }, client);
  assert.equal(listResp.result.prompts.length, 3);
  const names = listResp.result.prompts.map((p) => p.name);
  assert.deepEqual(names, [
    "short_drama_production_studio",
    "ecommerce_3d_promo_studio",
    "commercial_mv_4_modality_studio",
  ]);

  const dramaResp = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 202,
      method: "prompts/get",
      params: {
        name: "short_drama_production_studio",
        arguments: { topic: "Rainy cyberpunk alley reunion", aspect_ratio: "9:16", max_budget_usd: "1.8" },
      },
    },
    client
  );
  assert.equal(dramaResp.result.messages.length, 1);
  assert.match(dramaResp.result.messages[0].content.text, /estimate_video_cost/);
  assert.match(dramaResp.result.messages[0].content.text, /max_cost_usd=1\.8/);
  assert.match(dramaResp.result.messages[0].content.text, /utm_campaign=ainestra-multimodal-mcp/);

  const ecomResp = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 203,
      method: "prompts/get",
      params: { name: "ecommerce_3d_promo_studio", arguments: { product: "Titanium espresso cup" } },
    },
    client
  );
  assert.match(ecomResp.result.messages[0].content.text, /hitem3d-v2-image-to-3d/);

  const mvResp = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 204,
      method: "prompts/get",
      params: { name: "commercial_mv_4_modality_studio", arguments: { concept: "Orbital glass cathedral" } },
    },
    client
  );
  assert.match(mvResp.result.messages[0].content.text, /tripo-p-p2-text-to-3d/);

  const badMissing = await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 205, method: "prompts/get", params: { name: "short_drama_production_studio", arguments: {} } },
    client
  );
  assert.equal(badMissing.error.code, -32602);

  const badBudget = await handleJsonRpcMessage(
    {
      jsonrpc: "2.0",
      id: 206,
      method: "prompts/get",
      params: { name: "ecommerce_3d_promo_studio", arguments: { product: "Lamp", max_budget_usd: "-5" } },
    },
    client
  );
  assert.equal(badBudget.error.code, -32602);

  const unknownPrompt = await handleJsonRpcMessage(
    { jsonrpc: "2.0", id: 207, method: "prompts/get", params: { name: "nonexistent", arguments: {} } },
    client
  );
  assert.equal(unknownPrompt.error.code, -32602);
});

test("ready-to-import client configs in configs/ are valid JSON with safe placeholders", () => {
  const cfgDir = path.resolve("configs");
  const files = fs.readdirSync(cfgDir).filter((f) => f.endsWith(".json")).sort();
  assert.deepEqual(files, [
    "claude-desktop.json",
    "cline-mcp.json",
    "cursor-mcp.json",
    "docker-ghcr-mcp.json",
  ]);
  for (const file of files) {
    const raw = fs.readFileSync(path.join(cfgDir, file), "utf8");
    const parsed = JSON.parse(raw);
    const entry = parsed.mcpServers?.["ainestra-multimodal"];
    assert.ok(entry && typeof entry.command === "string", `${file} missing ainestra-multimodal entry`);
    assert.equal(entry.env?.AINESTRA_API_KEY, "sk-your-ainestra-key", `${file} must use safe placeholder key`);
    assert.match(raw, /https:\/\/api\.ainestracloud\.com/);
  }
});
