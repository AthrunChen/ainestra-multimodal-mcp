import test from "node:test";
import assert from "node:assert/strict";
import { AinestraClient } from "../src/client.mjs";
import { handleJsonRpcMessage } from "../src/server.mjs";
import { TOOL_DEFINITIONS } from "../src/tools.mjs";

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

test("MCP initialize and tools/list expose all 9 multimodal tools", async () => {
  const client = makeMockClient(() => ({ body: {} }));
  const initResp = await handleJsonRpcMessage({ jsonrpc: "2.0", id: 1, method: "initialize" }, client);
  assert.equal(initResp.result.protocolVersion, "2024-11-05");
  assert.equal(initResp.result.serverInfo.name, "ainestra-multimodal-mcp");

  const listResp = await handleJsonRpcMessage({ jsonrpc: "2.0", id: 2, method: "tools/list" }, client);
  assert.equal(listResp.result.tools.length, 9);
  assert.equal(listResp.result.tools.length, TOOL_DEFINITIONS.length);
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
