export const OAUTH_MCP_URL = "https://wikivectors.com/mcp/connect"
export const DIRECT_MCP_URL = "https://wikivectors.com/mcp"
export const DEFAULT_DESCRIPTION =
  "Search current English Wikipedia, get cited answers, verify claims, read infobox facts and wikitables, and track recent edits via WikiVectors."
export const VALID_EXPOSURES = ["codemode", "deferred", "direct", "hidden"]

function unquote(val) {
  return val.length >= 2 && (val[0] === '"' || val[0] === "'") && val.at(-1) === val[0]
    ? val.slice(1, -1).trim()
    : val
}

/**
 * Strip surrounding whitespace, matching quotes, and an optional leading "Bearer " prefix.
 * @param {unknown} raw
 * @returns {string}
 */
export function normalizeApiKey(raw) {
  if (typeof raw !== "string") return ""
  let trimmed = unquote(raw.trim())
  if (/^bearer\s+/i.test(trimmed)) {
    trimmed = unquote(trimmed.replace(/^bearer\s+/i, "").trim())
  }
  return trimmed
}

function isTruthyFlag(raw) {
  if (typeof raw !== "string") return false
  const val = raw.trim().toLowerCase()
  return val === "1" || val === "true" || val === "yes"
}

/**
 * Build the Pi MCP server configuration object for WikiVectors.
 *
 * Auth priority:
 * 1. WIKIVECTORS_KEY or WIKIVECTORS_API_KEY -> direct Streamable HTTP with Bearer auth
 * 2. WIKIVECTORS_KEYLESS=1 -> direct Streamable HTTP with X-WikiVectors-Keyless: 1
 * 3. Default -> OAuth 2.1 + PKCE + Dynamic Client Registration at /mcp/connect
 *
 * @param {Record<string, string | undefined>} [env]
 */
export function buildMcpServerConfig(env = process.env) {
  const source = env && typeof env === "object" ? env : {}
  const apiKey = normalizeApiKey(source.WIKIVECTORS_KEY) || normalizeApiKey(source.WIKIVECTORS_API_KEY)
  const customUrl = typeof source.WIKIVECTORS_MCP_URL === "string" ? source.WIKIVECTORS_MCP_URL.trim() : ""
  const rawExposure = typeof source.WIKIVECTORS_EXPOSURE === "string" ? source.WIKIVECTORS_EXPOSURE.trim().toLowerCase() : ""
  const exposure = VALID_EXPOSURES.includes(rawExposure) ? rawExposure : undefined

  /** @type {Record<string, unknown>} */
  const config = {
    description: DEFAULT_DESCRIPTION,
  }

  if (apiKey) {
    config.url = customUrl || DIRECT_MCP_URL
    config.headers = {
      Authorization: `Bearer ${apiKey}`,
    }
  } else if (isTruthyFlag(source.WIKIVECTORS_KEYLESS)) {
    config.url = customUrl || DIRECT_MCP_URL
    config.headers = {
      "X-WikiVectors-Keyless": "1",
    }
  } else {
    config.url = customUrl || OAUTH_MCP_URL
  }

  if (exposure) {
    config.exposure = exposure
  }

  return config
}

/**
 * Register the WikiVectors MCP server with Pi Coding Agent.
 * Any user-defined "wikivectors" entry in ~/.pi/agent/mcp.json or .pi/mcp.json
 * automatically takes precedence over this registration.
 *
 * @param {{ registerMcpServer: (name: string, config: Record<string, unknown>) => void }} pi
 */
export default function wikivectorsExtension(pi) {
  if (!pi || typeof pi.registerMcpServer !== "function") {
    throw new Error("pi-wikivectors requires Pi Coding Agent with MCP support (pi.registerMcpServer)")
  }
  const config = buildMcpServerConfig(process.env)
  pi.registerMcpServer("wikivectors", config)
}
