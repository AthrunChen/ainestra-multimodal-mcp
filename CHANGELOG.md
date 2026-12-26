# Changelog

All notable changes to `@ainestracloud/multimodal-mcp` are documented in this file.

## [1.4.0] - 2026-12-26

### Security & Reliability
- Enforced strict HTTPS-only URL validation on `AINESTRA_BASE_URL` and multimodal `image_url` inputs, plus relative-path-only `poll_url` validation and `redirect: "error"` to prevent SSRF and credential/authorization leaks.
- Added idempotent `429`/`502`/`503`/`504` retry with bounded `Retry-After` backoff reusing the exact `Idempotency-Key` across async video, image, music, and 3D submissions to prevent double billing on transient errors.
- Added optional per-call `max_cost_usd` (`X-Max-Cost`) spend ceiling parameter to `generate_video`, `generate_image_async`, `generate_music`, and `generate_3d`, plus automatic `Idempotency-Key` generation for async image jobs.

## [1.3.0] - 2026-12-25

### Added
- Official MCP Bundle (`.mcpb` v0.3 Desktop Extension) packaging script (`npm run build:mcpb`), `manifest.json`, and deterministic GitHub Release artifact with verified `fileSha256`.
- Official Model Context Protocol Registry (`registry.modelcontextprotocol.io`) `server.json` (`2025-12-11` schema) with GitHub Actions OIDC auto-publishing workflow (`publish-mcp.yml`).
- OCI ownership annotation (`io.modelcontextprotocol.server.name`) in `Dockerfile`.
- Upgraded default multimodal model examples to frontier 2026-12 models (`seedance-2.0-mini-720p`, `Veo-3.1-lite-1080P`, `kling-v3-pro`, `gpt-image-2.6-sunburst`, `suno-v6`, `tripo-h-v3.1-text-to-3d`).

## [1.2.0] - 2026-12-25

### Added
- MCP `2025-03-26` protocol negotiation with backward compatibility for `2024-11-05` clients.
- Full MCP Tool Annotations (`title`, `readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`) on all 10 tools.
- Complete parameter `description` metadata, numeric bounds, and `additionalProperties: false` across all 10 tool input schemas.
- GitHub Actions CI matrix testing Node.js 20 and 22, `SECURITY.md`, and expanded schema compliance unit tests.

## [1.1.0] - 2026-12-25

### Added
- Official MCP Registry `server.json` manifest.
- Zero-key `get_public_pricing` tool backed by sanitized `GET /api/v1/pricing/public`.
- Live Glama MCP Directory score badge and verification links.

## [1.0.0] - 2026-12-24

### Added
- Initial zero-dependency stdio MCP server exposing 9 multimodal tools for Ainestra Cloud Video, Image, Music, and 3D APIs.
