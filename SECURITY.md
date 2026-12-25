# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| 1.2.x | Yes |
| 1.1.x | Security fixes only |
| < 1.1.0 | No |

## Credential & Privacy Model

- `@ainestracloud/multimodal-mcp` has **zero third-party runtime dependencies** (Node.js built-ins only) and communicates exclusively with the configured `AINESTRA_BASE_URL` (default `https://api.ainestracloud.com`).
- `AINESTRA_API_KEY` is read strictly from environment variables and is never logged, written to disk, or sent on unauthenticated public endpoints such as `get_public_pricing`.
- All mutating generation tools inject per-request `Idempotency-Key` headers and never access local files outside standard stdio JSON-RPC transport.

## Reporting a Vulnerability

Please report security issues privately via GitHub Security Advisories on [AthrunChen/ainestra-multimodal-mcp](https://github.com/AthrunChen/ainestra-multimodal-mcp/security/advisories/new) rather than opening a public issue. We acknowledge reports within 48 hours.
