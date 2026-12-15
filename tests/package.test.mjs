import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import wikivectorsExtension, {
  OAUTH_MCP_URL,
  DIRECT_MCP_URL,
  DEFAULT_DESCRIPTION,
  VALID_EXPOSURES,
  normalizeApiKey,
  buildMcpServerConfig,
} from "../extensions/wikivectors.js"

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

test("normalizeApiKey strips whitespace, quotes, and Bearer prefix", () => {
  assert.equal(normalizeApiKey(""), "")
  assert.equal(normalizeApiKey("   "), "")
  assert.equal(normalizeApiKey(null), "")
  assert.equal(normalizeApiKey(' "Bearer wv_example_token_123" '), "wv_example_token_123")
  assert.equal(normalizeApiKey("bearer wv_example_token_456"), "wv_example_token_456")
  assert.equal(normalizeApiKey("'wv_example_token_789'"), "wv_example_token_789")
  assert.equal(normalizeApiKey('Bearer "wv_example_quoted"'), "wv_example_quoted")
})

test("buildMcpServerConfig defaults to OAuth Streamable HTTP endpoint", () => {
  const cfg = buildMcpServerConfig({})
  assert.equal(cfg.url, OAUTH_MCP_URL)
  assert.equal(cfg.description, DEFAULT_DESCRIPTION)
  assert.equal(cfg.headers, undefined)
  assert.equal(cfg.exposure, undefined)
})

test("buildMcpServerConfig uses WIKIVECTORS_KEY > WIKIVECTORS_API_KEY for direct auth", () => {
  const cfg1 = buildMcpServerConfig({ WIKIVECTORS_API_KEY: "Bearer wv_example_1" })
  assert.equal(cfg1.url, DIRECT_MCP_URL)
  assert.deepEqual(cfg1.headers, { Authorization: "Bearer wv_example_1" })

  const cfg2 = buildMcpServerConfig({ WIKIVECTORS_KEY: '"wv_example_2"' })
  assert.equal(cfg2.url, DIRECT_MCP_URL)
  assert.deepEqual(cfg2.headers, { Authorization: "Bearer wv_example_2" })

  const cfg3 = buildMcpServerConfig({
    WIKIVECTORS_KEY: "wv_primary",
    WIKIVECTORS_API_KEY: "wv_alias",
  })
  assert.deepEqual(cfg3.headers, { Authorization: "Bearer wv_primary" })

  const cfg4 = buildMcpServerConfig({
    WIKIVECTORS_KEY: "   ",
    WIKIVECTORS_API_KEY: 'Bearer "wv_fallback"',
  })
  assert.deepEqual(cfg4.headers, { Authorization: "Bearer wv_fallback" })
})

test("buildMcpServerConfig supports keyless mode via WIKIVECTORS_KEYLESS", () => {
  for (const val of ["1", "true", "TRUE", "yes"]) {
    const cfg = buildMcpServerConfig({ WIKIVECTORS_KEYLESS: val })
    assert.equal(cfg.url, DIRECT_MCP_URL)
    assert.deepEqual(cfg.headers, { "X-WikiVectors-Keyless": "1" })
  }

  const off = buildMcpServerConfig({ WIKIVECTORS_KEYLESS: "0" })
  assert.equal(off.url, OAUTH_MCP_URL)
  assert.equal(off.headers, undefined)
})

test("buildMcpServerConfig supports WIKIVECTORS_MCP_URL and WIKIVECTORS_EXPOSURE", () => {
  for (const exp of VALID_EXPOSURES) {
    const cfg = buildMcpServerConfig({
      WIKIVECTORS_MCP_URL: "https://example.test/mcp",
      WIKIVECTORS_EXPOSURE: exp.toUpperCase(),
    })
    assert.equal(cfg.url, "https://example.test/mcp")
    assert.equal(cfg.exposure, exp)
  }

  const invalid = buildMcpServerConfig({ WIKIVECTORS_EXPOSURE: "bogus" })
  assert.equal(invalid.exposure, undefined)
})

test("default extension registers wikivectors MCP server via pi.registerMcpServer", () => {
  const calls = []
  const fakePi = {
    registerMcpServer(name, config) {
      calls.push({ name, config })
    },
  }
  const prevKey = process.env.WIKIVECTORS_API_KEY
  const prevKeyAlt = process.env.WIKIVECTORS_KEY
  const prevKeyless = process.env.WIKIVECTORS_KEYLESS
  const prevUrl = process.env.WIKIVECTORS_MCP_URL
  const prevExp = process.env.WIKIVECTORS_EXPOSURE
  delete process.env.WIKIVECTORS_API_KEY
  delete process.env.WIKIVECTORS_KEY
  delete process.env.WIKIVECTORS_KEYLESS
  delete process.env.WIKIVECTORS_MCP_URL
  delete process.env.WIKIVECTORS_EXPOSURE
  try {
    wikivectorsExtension(fakePi)
  } finally {
    if (prevKey !== undefined) process.env.WIKIVECTORS_API_KEY = prevKey
    if (prevKeyAlt !== undefined) process.env.WIKIVECTORS_KEY = prevKeyAlt
    if (prevKeyless !== undefined) process.env.WIKIVECTORS_KEYLESS = prevKeyless
    if (prevUrl !== undefined) process.env.WIKIVECTORS_MCP_URL = prevUrl
    if (prevExp !== undefined) process.env.WIKIVECTORS_EXPOSURE = prevExp
  }

  assert.equal(calls.length, 1)
  assert.equal(calls[0].name, "wikivectors")
  assert.equal(calls[0].config.url, OAUTH_MCP_URL)
  assert.equal(calls[0].config.description, DEFAULT_DESCRIPTION)
})

test("default extension throws a clear error when pi.registerMcpServer is missing", () => {
  assert.throws(() => wikivectorsExtension({}), /registerMcpServer/)
  assert.throws(() => wikivectorsExtension(null), /registerMcpServer/)
})

test("package.json, skill, and all 5 prompt templates conform to Pi package conventions", async () => {
  const pkg = JSON.parse(await readFile(path.join(ROOT, "package.json"), "utf8"))
  assert.equal(pkg.name, "pi-wikivectors")
  assert.ok(pkg.keywords.includes("pi-package"))
  assert.deepEqual(pkg.pi.extensions, ["./extensions/wikivectors.js"])
  assert.deepEqual(pkg.pi.skills, ["./skills"])
  assert.deepEqual(pkg.pi.prompts, ["./prompts"])
  assert.equal(pkg.dependencies, undefined)
  assert.equal(pkg.peerDependencies["@earendil-works/pi-coding-agent"], "*")

  const skill = await readFile(path.join(ROOT, "skills", "wikivectors", "SKILL.md"), "utf8")
  assert.match(skill, /^---\r?\n/)
  assert.match(skill, /name:\s*wikivectors/)
  assert.match(skill, /CC BY-SA 4\.0/)

  for (const name of ["wiki-ask", "wiki-search", "wiki-check", "wiki-facts", "wiki-changes"]) {
    const prompt = await readFile(path.join(ROOT, "prompts", `${name}.md`), "utf8")
    assert.match(prompt, /^---\r?\n/, `${name}.md must have YAML frontmatter`)
    assert.match(prompt, /description:/, `${name}.md must have description`)
    assert.match(prompt, /argument-hint:/, `${name}.md must have argument-hint`)
    assert.match(prompt, /\$ARGUMENTS/, `${name}.md must use $ARGUMENTS`)
    assert.match(prompt, /CC BY-SA 4\.0/, `${name}.md must require CC BY-SA 4.0 attribution`)
  }
})
