# Changelog

All notable changes to `@ainestracloud/multimodal-mcp` are documented in this file.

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
