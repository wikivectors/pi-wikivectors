export const OAUTH_MCP_URL: "https://wikivectors.com/mcp/connect"
export const DIRECT_MCP_URL: "https://wikivectors.com/mcp"
export const DEFAULT_DESCRIPTION: string
export const VALID_EXPOSURES: readonly ["codemode", "deferred", "direct", "hidden"]

export type WikiVectorsExposure = (typeof VALID_EXPOSURES)[number]

export interface WikiVectorsMcpConfig {
  url: string
  description: string
  headers?: Record<string, string>
  exposure?: WikiVectorsExposure
}

export interface PiMcpRegistry {
  registerMcpServer(name: string, config: WikiVectorsMcpConfig): void
}

export function normalizeApiKey(raw: unknown): string
export function buildMcpServerConfig(env?: Record<string, string | undefined>): WikiVectorsMcpConfig
export default function wikivectorsExtension(pi: PiMcpRegistry): void
