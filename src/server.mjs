import readline from "node:readline";
import { AinestraClient, CLIENT_VERSION } from "./client.mjs";
import { TOOL_DEFINITIONS, dispatchTool } from "./tools.mjs";
import { PROMPT_DEFINITIONS, renderPrompt } from "./prompts.mjs";

const SUPPORTED_PROTOCOL_VERSIONS = ["2025-03-26", "2024-11-05"];
const DEFAULT_PROTOCOL_VERSION = "2025-03-26";
const SERVER_INFO = { name: "ainestra-multimodal-mcp", version: CLIENT_VERSION };

export async function handleJsonRpcMessage(msg, client) {
  if (!msg || msg.jsonrpc !== "2.0" || !msg.method) {
    return null;
  }
  const hasId = Object.prototype.hasOwnProperty.call(msg, "id") && msg.id !== undefined;

  try {
    if (msg.method === "initialize") {
      const requested = msg.params?.protocolVersion;
      const negotiated = SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
        ? requested
        : DEFAULT_PROTOCOL_VERSION;
      return {
        jsonrpc: "2.0",
        id: msg.id,
        result: {
          protocolVersion: negotiated,
          capabilities: { tools: {}, prompts: {} },
          serverInfo: SERVER_INFO,
        },
      };
    }
    if (msg.method === "notifications/initialized" || msg.method === "initialized") {
      return null;
    }
    if (msg.method === "ping") {
      return hasId ? { jsonrpc: "2.0", id: msg.id, result: {} } : null;
    }
    if (msg.method === "tools/list") {
      return {
        jsonrpc: "2.0",
        id: msg.id,
        result: { tools: TOOL_DEFINITIONS },
      };
    }
    if (msg.method === "prompts/list") {
      return {
        jsonrpc: "2.0",
        id: msg.id,
        result: { prompts: PROMPT_DEFINITIONS },
      };
    }
    if (msg.method === "prompts/get") {
      const { name, arguments: promptArgs } = msg.params || {};
      try {
        const rendered = renderPrompt(name, promptArgs || {});
        return {
          jsonrpc: "2.0",
          id: msg.id,
          result: rendered,
        };
      } catch (err) {
        return {
          jsonrpc: "2.0",
          id: msg.id,
          error: { code: -32602, message: String(err?.message || err) },
        };
      }
    }
    if (msg.method === "tools/call") {
      const { name, arguments: toolArgs } = msg.params || {};
      try {
        const output = await dispatchTool(client, name, toolArgs || {});
        return {
          jsonrpc: "2.0",
          id: msg.id,
          result: {
            content: [{ type: "text", text: JSON.stringify(output, null, 2) }],
          },
        };
      } catch (err) {
        return {
          jsonrpc: "2.0",
          id: msg.id,
          result: {
            isError: true,
            content: [{ type: "text", text: String(err?.message || err) }],
          },
        };
      }
    }
    if (!hasId) return null;
    return {
      jsonrpc: "2.0",
      id: msg.id,
      error: { code: -32601, message: `Method not found: ${msg.method}` },
    };
  } catch (err) {
    if (!hasId) return null;
    return {
      jsonrpc: "2.0",
      id: msg.id,
      error: { code: -32603, message: String(err?.message || err) },
    };
  }
}

export function startStdioServer({ apiKey, baseUrl, input = process.stdin, output = process.stdout } = {}) {
  const client = new AinestraClient({ apiKey, baseUrl });
  const rl = readline.createInterface({ input, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      output.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n"
      );
      return;
    }
    const resp = await handleJsonRpcMessage(msg, client);
    if (resp) {
      output.write(JSON.stringify(resp) + "\n");
    }
  });
  return rl;
}
