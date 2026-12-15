# pi-wikivectors

Official [Pi Coding Agent](https://pi.dev) package for **[WikiVectors](https://wikivectors.com)** — current English Wikipedia (updated within the hour) for AI agents, with exact revision permalinks and CC BY-SA 4.0 attribution.

Zero runtime dependencies. Installs directly from GitHub and gives Pi:

- **All 11 WikiVectors MCP tools** via `pi.registerMcpServer("wikivectors", …)` over Streamable HTTP (OAuth 2.1 + PKCE + DCR by default, or API key / keyless via env vars)
- **Bundled Agent Skill (`wikivectors`)** with tool-selection, no-guessing, and revision-citation rules
- **Five ready slash commands**: `/wiki-ask`, `/wiki-search`, `/wiki-check`, `/wiki-facts`, `/wiki-changes`

## Install

```bash
pi install git:github.com/wikivectors/pi-wikivectors
```

Then start `pi` and sign in once with your email (1,000 free searches/month, no credit card):

```text
/mcp login wikivectors
```

Want to try it for a single session without modifying your settings?

```bash
pi -e git:github.com/wikivectors/pi-wikivectors
```

## Authentication modes

The extension picks the right WikiVectors MCP endpoint automatically:

| Mode | Configuration | Endpoint |
| --- | --- | --- |
| **OAuth 2.1 (default)** | No env vars needed; run `/mcp login wikivectors` once inside Pi | `https://wikivectors.com/mcp/connect` |
| **API key (headless / CI)** | Set `WIKIVECTORS_API_KEY` (or `WIKIVECTORS_KEY`) | `https://wikivectors.com/mcp` |
| **Keyless free tries** | Set `WIKIVECTORS_KEYLESS=1` (search, pages, facts, tables, identify, titles, similar, changes) | `https://wikivectors.com/mcp` |

### Optional environment variables

- `WIKIVECTORS_EXPOSURE`: override Pi's MCP tool exposure (`codemode`, `deferred`, `direct`, or `hidden`). Defaults to Pi's standard `codemode` exposure so the 11 tools stay out of your context until needed; set `WIKIVECTORS_EXPOSURE=direct` if you want all 11 tools declared directly on every turn.
- `WIKIVECTORS_MCP_URL`: override the MCP server URL (useful for testing or proxies).

Any `wikivectors` entry you define manually in `~/.pi/agent/mcp.json` or `.pi/mcp.json` automatically takes precedence over this extension's registration.

## Slash commands

| Command | What it does |
| --- | --- |
| `/wiki-ask <question>` | Get a short cited answer from current English Wikipedia (or "No answer") |
| `/wiki-search <query>` | Hybrid keyword + meaning search over Wikipedia paragraphs |
| `/wiki-check <claims>` | Batch fact-check up to 10 claims in one call with a verdict table |
| `/wiki-facts <page or entity>` | Disambiguate an entity and fetch infobox facts and wikitables |
| `/wiki-changes <page, prefix, or pattern>` | Inspect recent Wikipedia edits and paragraph diffs (last 30 days) |

## All 11 MCP tools

`search_wikipedia` · `answer_question` · `get_pages` · `get_page_facts` · `get_page_tables` · `identify` · `find_titles` · `find_similar` · `changes_since` · `watch_page` · `get_key`

## Prefer `mcp.json` without an extension?

```bash
pi mcp add wikivectors --url https://wikivectors.com/mcp/connect
pi mcp login wikivectors
```

Or with an API key:

```bash
pi mcp add wikivectors --url https://wikivectors.com/mcp --bearer-token-env-var WIKIVECTORS_API_KEY
```

## Development

```bash
npm test
```

## Links

- Documentation: https://wikivectors.com/docs/mcp#pi-package
- Full API reference: https://wikivectors.com/docs
- Privacy policy: https://wikivectors.com/privacy
- License: MIT
