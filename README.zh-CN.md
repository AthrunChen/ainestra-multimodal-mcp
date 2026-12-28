# `@ainestracloud/multimodal-mcp`（多模态官方 MCP 服务器）

[English](./README.md) | **简体中文**

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-athrunchen-ainestra-multimodal-mcp-dd400d14/badge.svg)](https://www.tensorblock.co/mcp/servers/github-athrunchen-ainestra-multimodal-mcp-dd400d14)
[![Glama MCP Server Score](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp/badges/score.svg)](https://glama.ai/mcp/servers/AthrunChen/ainestra-multimodal-mcp)

**[Ainestra Cloud](https://ainestracloud.com/zh-hans/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)** 官方 **Model Context Protocol (MCP)** 服务器，零第三方依赖，已上架 **Official MCP Registry (`io.github.AthrunChen/ainestra-multimodal-mcp`)** 与 **Glama (A 级评分)**，支持 Claude Desktop、Claude Code、Cursor、Cline、Codex、Cherry Studio 与 OpenClaw 直接调用：

- **视频生成**：Seedance 2.0/2.5、Google Veo 3.1、可灵 Kling v3/v4 Pro、MiniMax H3（支持免费预估价 `/v1/videos/estimate` + 幂等防重扣）
- **4K/8K 生图**：GPT Image 2.6、NanoBanana 3、Seedream 5.5、Grok Imagine 2.0
- **音乐与音轨分离**：Suno v6、FlowMusic v1、MiniMax Music 2.6（支持翻唱、人声/伴奏分轨、续写）
- **3D 网格与拓扑**：Tripo v3.1/P2、HiTem3D v2、Trellis（支持 GLB→OBJ/FBX 转换、重拓扑、分割）

- **获取 API Key 与官网**：[Ainestra Cloud 中文官网](https://ainestracloud.com/zh-hans/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)
- **实时 7 天状态与首字延迟**：[服务状态页](https://ainestracloud.com/zh-hans/status/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)
- **完整中文接入文档**：[开发者文档](https://docs.ainestracloud.com/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)

---

## 一键接入配置（`configs/`）

复制对应模板并将 `sk-your-ainestra-key` 替换为你的 [Ainestra API Key](https://ainestracloud.com/zh-hans/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp) 即可使用：

- **Claude Desktop**：[`configs/claude-desktop.json`](./configs/claude-desktop.json)
- **Cursor**：[`configs/cursor-mcp.json`](./configs/cursor-mcp.json)
- **Cline / Roo Code**（已自动免确认只读查询/估价工具）：[`configs/cline-mcp.json`](./configs/cline-mcp.json)
- **免本地 Node（多架构 GHCR Docker）**：[`configs/docker-ghcr-mcp.json`](./configs/docker-ghcr-mcp.json)
- **Claude Code CLI 一行命令安装**：
  ```bash
  claude mcp add ainestra-multimodal -e AINESTRA_API_KEY="sk-your-ainestra-key" -- npx -y github:AthrunChen/ainestra-multimodal-mcp
  ```

---

## 内置 3 套一键多模态生产工作流提示词（MCP Prompts）

安装后直接在 Claude Desktop、Claude Code、Cursor 或 Cherry Studio 的 MCP Prompt 菜单一键触发；每套流程均内置免费前置估价（`estimate_video_cost`）与单任务费用上限（`X-Max-Cost`）：

| MCP Prompt 名称 | 一键串联模态 | 默认前沿模型 |
| --- | --- | --- |
| `short_drama_production_studio` | 视频估价 → 9:16 关键帧 → 图生视频 → 原创配乐 BGM | `gpt-image-2.6-sunburst` → `seedance-2.0-mini-720p` → `suno-v6` |
| `ecommerce_3d_promo_studio` | 2K 棚拍商品海报 → 图生 3D GLB 模型 → 1080P 旋转展示视频 | `gpt-image-2.6-flare` → `hitem3d-v2-image-to-3d` → `Veo-3.1-lite-1080P` |
| `commercial_mv_4_modality_studio` | 完整歌曲与分轨 → 专辑主视觉 → 1080P MV 主镜头 → 3D 舞台道具 | `flowmusic-v1` / `suno-v6` → `gpt-image-2.6-flare` → `Veo-3.1-lite-1080P` → `tripo-p-p2-text-to-3d` |

---

## 本地测试

```bash
npm test
```

## 开源协议

MIT © 2026 [Ainestra Cloud](https://ainestracloud.com/zh-hans/?utm_source=github&utm_medium=oss&utm_campaign=ainestra-multimodal-mcp)
