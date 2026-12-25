# `@ainestracloud/multimodal-mcp`

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-athrunchen-ainestra-multimodal-mcp-dd400d14/badge.svg)](https://www.tensorblock.co/mcp/servers/github-athrunchen-ainestra-multimodal-mcp-dd400d14)
[![Glama MCP Server Score](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp/badges/score.svg)](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp)

Official **Model Context Protocol (MCP)** server for **[Ainestra Cloud](https://ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)** — enabling Claude Desktop, Claude Code, Cursor, Cline, Codex, and OpenClaw agents to generate **Videos (Seedance 2.0/2.6, Google Veo 3.1, Kling 4.0/4.5, Wan 3.0, MiniMax H3, MAGI-2)**, **Music & Vocal Stems (Suno v5/v6)**, **3D Meshes & Retopology (Tripo v3.1, HiTem3D, Trellis)**, and **4K/8K Images (GPT Image 2.6, NanoBanana 3, Seedream 5.5)** through zero-dependency Node.js stdio.

- **Official Website & Get API Key**: [https://ainestracloud.com/](https://ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp) ([简体中文](https://ainestracloud.com/zh-hans/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp))
- **Live 7-Day Status & TTFT**: [https://ainestracloud.com/status/](https://ainestracloud.com/status/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)
- **Complete Technical Docs**: [https://docs.ainestracloud.com/](https://docs.ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)
- **Transparent Pricing**: `¥1 = $5 credits` (`$1 = ¥0.20`), zero-cost `/v1/videos/estimate` & `/v1/3d/estimate`.

## Quick Install (Zero Dependencies, Node >= 18)

Add to Claude Desktop (`claude_desktop_config.json`), Cursor, or Claude Code MCP settings directly from GitHub:

```json
{
  "mcpServers": {
    "ainestra-multimodal": {
      "command": "npx",
      "args": ["-y", "github:AthrunChen/ainestra-multimodal-mcp"],
      "env": {
        "AINESTRA_API_KEY": "sk-your-ainestra-key",
        "AINESTRA_BASE_URL": "https://api.ainestracloud.com"
      }
    }
  }
}
```

Or run locally from source / Docker:

```bash
git clone https://github.com/AthrunChen/ainestra-multimodal-mcp.git
cd ainestra-multimodal-mcp
AINESTRA_API_KEY="sk-your-ainestra-key" node ./bin/ainestra-mcp.mjs
```

## Included MCP Tools (10)

| Tool | Endpoint | Description |
| --- | --- | --- |
| `list_models` | `GET /v1/models` / `/v1/videos/models` | Zero-cost model & video capability discovery |
| `estimate_video_cost` | `POST /v1/videos/estimate` | Zero-cost pre-flight quote before rendering |
| `generate_video` | `POST /v1/videos` | Async video generation with automatic `Idempotency-Key` |
| `get_video_task` | `GET /v1/videos/{task_id}` | Poll task status & signed MP4 CDN download URL |
| `generate_image_async` | `POST /v1/images/generations/async` | Async 1K–4K/8K image generation & polling |
| `generate_music` | `POST /v1/music/generations` | Suno v5/v6 full song generation |
| `music_action` | `POST /v1/music/actions/{action}` | `cover`, `stems` (vocal/instrumental split), `extend`, `upsample-tags` |
| `generate_3d` | `POST /v1/3d/generations` | Text/Image-to-3D GLB mesh generation |
| `threed_action` | `POST /v1/3d/actions/{action}` | `convert` (GLB→OBJ/FBX), `retopology`, `segment`, `complete` |
| `get_public_pricing` | `GET /api/v1/pricing/public` | Live sanitized public pricing & official savings comparison (no API key required) |

## Try & Inspect Online (Glama MCP Directory)

Browse tool schemas, check quality scores, and test this server online using [MCP Inspector](https://glama.ai/mcp/inspector) via our [Glama MCP Server listing](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp):

- View all 10 multimodal tool definitions and security/quality score on [Glama](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp)
- Official MCP Registry metadata included in [`server.json`](server.json) and `https://ainestracloud.com/.well-known/mcp.json`

## Testing

```bash
npm test
```

## Related Open-Source Tools

- [multi-agent-gateway-starter](https://github.com/AthrunChen/multi-agent-gateway-starter) — Polyglot Python/TS starter kit & CLI for OpenAI Agents SDK, LangGraph, Pydantic AI, Vercel AI SDK & Anthropic SDK
- [toonflow-media-bridge](https://github.com/AthrunChen/toonflow-media-bridge) — Unified Text/Image/Video bridge & MCP server for Toonflow AI short-drama workflows
- [agent-eval-matrix](https://github.com/AthrunChen/agent-eval-matrix) — Multi-model LLM eval harness with 4 deterministic graders and best-value cost-savings routing
- [llm-gateway-smoke](https://github.com/AthrunChen/llm-gateway-smoke) — Multi-protocol conformance, SSE TTFT & failover smoke verifier with JUnit XML CI reports
- [prompt-cache-radar](https://github.com/AthrunChen/prompt-cache-radar) — Local diagnostic proxy & MCP server inspecting Anthropic/OpenAI prompt cache hit rates and prefix drift
- [mcp-tool-token-budget](https://github.com/AthrunChen/mcp-tool-token-budget) — CLI & MCP server auditing MCP tool schemas for context-window token bloat and CI budgets
- [hyperframes-ai-assets](https://github.com/AthrunChen/hyperframes-ai-assets) — Declarative AI visual asset generator, lockfile cache & MCP server for HyperFrames / HTML video compositions
- [coding-agent-env-setup](https://github.com/AthrunChen/coding-agent-env-setup) — One-command config doctor for Claude Code, Codex, Cline, and OpenCode
- [ai-model-price-bench](https://github.com/AthrunChen/ai-model-price-bench) — Real-time LLM pricing & latency benchmarking CLI
- [ainestra-cli](https://github.com/AthrunChen/ainestra-cli) — Terminal CLI for multi-vendor LLM chat and multimodal workflows
- [storyboard-asset-kit](https://github.com/AthrunChen/storyboard-asset-kit) — Multimodal storyboard-to-video asset pipeline CLI
## License

MIT © 2026 [Ainestra Cloud](https://ainestracloud.com/)
