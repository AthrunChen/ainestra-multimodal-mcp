# `@ainestracloud/multimodal-mcp`

**English** | [简体中文](./README.zh-CN.md)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-athrunchen-ainestra-multimodal-mcp-dd400d14/badge.svg)](https://www.tensorblock.co/mcp/servers/github-athrunchen-ainestra-multimodal-mcp-dd400d14)
[![Glama MCP Server Score](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp/badges/score.svg)](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp)

Official **Model Context Protocol (MCP)** server for **[Ainestra Cloud](https://ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)** — enabling Claude Desktop, Claude Code, Cursor, Cline, Codex, Cherry Studio, and OpenClaw agents to generate **Videos (Seedance 2.0/2.5, Google Veo 3.1, Kling v3/v4 Pro, MiniMax H3)**, **Music & Vocal Stems (Suno v6, FlowMusic v1, MiniMax Music 2.6)**, **3D Meshes & Retopology (Tripo v3.1/P2, HiTem3D v2, Trellis)**, and **4K/8K Images (GPT Image 2.6, NanoBanana 3, Seedream 5.5, Grok Imagine 2.0)** through zero-dependency Node.js stdio, multi-arch GHCR Docker, or one-click `.mcpb` Desktop Extension bundle.

- **Official Website & Get API Key**: [Ainestra Cloud Console](https://ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp) ([简体中文官网](https://ainestracloud.com/zh-hans/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp))
- **Live 7-Day Status & TTFT**: [Status Page](https://ainestracloud.com/status/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)
- **Complete Technical Docs**: [Developer Docs](https://docs.ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)
- **Transparent Pricing**: `¥1 = $5 credits` (`$1 = ¥0.20`), zero-cost `/v1/videos/estimate` & `/v1/3d/estimate`.

## One-Click Client Configs (`configs/`)

Copy-paste ready templates (replace `sk-your-ainestra-key` with your [Ainestra API key](https://ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)):

- **Claude Desktop**: [`configs/claude-desktop.json`](./configs/claude-desktop.json)
- **Cursor**: [`configs/cursor-mcp.json`](./configs/cursor-mcp.json)
- **Cline / Roo Code** (with read-only tools pre-approved): [`configs/cline-mcp.json`](./configs/cline-mcp.json)
- **Zero-Node Multi-Arch GHCR Docker**: [`configs/docker-ghcr-mcp.json`](./configs/docker-ghcr-mcp.json)
- **Claude Code CLI (1-command install)**:
  ```bash
  claude mcp add ainestra-multimodal -e AINESTRA_API_KEY="sk-your-ainestra-key" -- npx -y github:AthrunChen/ainestra-multimodal-mcp
  ```

## Built-In 1-Click MCP Studio Prompts (`prompts/list`)

Supported natively by Claude Desktop, Claude Code (`/mcp__ainestra-multimodal__...`), Cursor, and Cherry Studio — each prompt enforces zero-cost pre-flight quotes (`estimate_video_cost`) and per-job spending ceilings (`X-Max-Cost`):

| MCP Prompt | Modality Chain | Default Models |
| --- | --- | --- |
| `short_drama_production_studio` | Quote → 9:16 Keyframe → Image-to-Video → Original BGM | `gpt-image-2.6-sunburst` → `seedance-2.0-mini-720p` → `suno-v6` |
| `ecommerce_3d_promo_studio` | 2K Studio Poster → Image-to-3D GLB → 1080p Product Reveal | `gpt-image-2.6-flare` → `hitem3d-v2-image-to-3d` → `Veo-3.1-lite-1080P` |
| `commercial_mv_4_modality_studio` | Full Song + Stems → Album Visual → 1080p MV Shot → 3D Prop | `flowmusic-v1` / `suno-v6` → `gpt-image-2.6-flare` → `Veo-3.1-lite-1080P` → `tripo-p-p2-text-to-3d` |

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

Or run the published **Docker image (GHCR)** directly with zero local Node setup:

```bash
docker run --rm -i \
  -e AINESTRA_API_KEY="sk-your-ainestra-key" \
  -e AINESTRA_BASE_URL="https://api.ainestracloud.com" \
  ghcr.io/athrunchen/ainestra-multimodal-mcp:latest
```

Or install the signed **MCP Bundle (`.mcpb`) Desktop Extension** directly from [GitHub Releases (`v1.4.0`)](https://github.com/AthrunChen/ainestra-multimodal-mcp/releases/latest) or run locally from source:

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

## Official MCP Registry & Glama Directory

- **Official MCP Registry**: Published as `io.github.AthrunChen/ainestra-multimodal-mcp` on [registry.modelcontextprotocol.io](https://registry.modelcontextprotocol.io/v0.1/servers?search=ainestra) with verified `.mcpb` bundle SHA-256 (`server.json` `2025-12-11` schema)
- **Glama MCP Directory (Rated A)**: View all 10 multimodal tool definitions, security/quality score, and test live in [MCP Inspector](https://glama.ai/mcp/inspector) via [Glama](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp)
- **Site Discovery Manifest**: `https://ainestracloud.com/.well-known/mcp.json`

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

MIT © 2026 [Ainestra Cloud](https://ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)
