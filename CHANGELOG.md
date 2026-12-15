# Changelog

## [0.1.1] - 2026-12-15

- Fixed `WIKIVECTORS_KEY` primary / `WIKIVECTORS_API_KEY` fallback precedence when `WIKIVECTORS_KEY` is blank, and trimmed matching quotes both before and after `Bearer `.

## [0.1.0] - 2026-12-15

- Initial release of the official Pi Coding Agent package for WikiVectors.
- Added zero-dependency extension (`extensions/wikivectors.js`) calling `pi.registerMcpServer("wikivectors", ...)` with OAuth 2.1 + PKCE + DCR (`/mcp/connect`), API key (`WIKIVECTORS_API_KEY` / `WIKIVECTORS_KEY`), and keyless (`WIKIVECTORS_KEYLESS=1`) modes plus optional `WIKIVECTORS_EXPOSURE` and `WIKIVECTORS_MCP_URL`.
- Bundled the `wikivectors` Agent Skill (`skills/wikivectors/SKILL.md`) covering all 11 MCP tools, no-guessing discipline, exact revision permalinks, and CC BY-SA 4.0 attribution.
- Bundled five Pi prompt templates (`/wiki-ask`, `/wiki-search`, `/wiki-check`, `/wiki-facts`, `/wiki-changes`).
