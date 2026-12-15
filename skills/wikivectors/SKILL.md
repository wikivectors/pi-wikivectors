---
name: wikivectors
description: Search, cite, and verify facts against current English Wikipedia (updated within the hour) using the WikiVectors MCP server. Use when answering questions about recent or rare facts, checking claims, looking up infobox facts or wikitables, disambiguating names, or tracking Wikipedia edits.
license: MIT
metadata:
  author: WikiVectors
  version: "0.1.0"
---

# WikiVectors: current English Wikipedia for Pi Coding Agent

WikiVectors indexes all of English Wikipedia as short, citable paragraphs and
follows live Wikipedia edits within the hour. Every result carries its article
title, section heading, canonical URL, exact `revision_id`, `permalink`
(`https://en.wikipedia.org/w/index.php?oldid=<revision_id>`), and CC BY-SA 4.0
attribution.

## When to use WikiVectors

- **Recent or changing facts**: current office holders, recent releases, sports
  results, deaths, or anything after your training cutoff.
- **Rare or exact facts**: dates, numbers, locations, memberships, or spellings
  where guessing would be wrong.
- **Fact-checking and citations**: verifying one or more claims with exact
  Wikipedia revision proof.
- **Structured Wikipedia data**: infobox fields (`get_page_facts`), wikitables
  (`get_page_tables`), name disambiguation (`identify`), title lookup
  (`find_titles`), similar articles (`find_similar`), or recent edits
  (`changes_since`).

Do not use WikiVectors for private company data, live market prices, or
software documentation that Wikipedia does not cover.

## The 11 MCP tools

In Pi, WikiVectors MCP tools are exposed under the `wikivectors` server
(`mcp__wikivectors__<tool>`).

| Tool | What it does | Reads or writes | Cost |
| --- | --- | --- | --- |
| `search_wikipedia` | Hybrid keyword + meaning search over Wikipedia paragraphs (`query`, `limit`, `min_match`, `max_age_days`). Start here. | Reads | 1 |
| `answer_question` | Short cited answer (`question`, optional `options`) or batch fact-check of up to 10 typed claims (`checks`: `yes_no`, `choice`, `number`, `text`). | Reads | 5 each |
| `get_pages` | Fetch 1–20 pages by `titles`, `wikidata_ids`, or `page_ids` (optional `full`, `as_of`). Follows redirects and accepts Wikipedia URLs. | Reads | 1 each |
| `get_page_facts` | Structured infobox facts (born, died, office, founders, population, etc.) for a page (optional `as_of`). | Reads | 1 |
| `get_page_tables` | Structured wikitables (columns, rows, notes) for a page (optional `table`, `max_rows`). | Reads | 1 |
| `identify` | Resolve an ambiguous name (`name`, optional `hint`, `kind`). Only trust `match` when `sure` is `true`; otherwise inspect `candidates`. | Reads | 1 |
| `find_titles` | List article titles by `prefix` or wildcard `pattern` (`sort`: `popular`, `newest`, `title`). | Reads | 1 |
| `find_similar` | Find related pages by semantic similarity from a `title` or `passage_id`. | Reads | 1 |
| `changes_since` | Recent edits, moves, and deletes (last 30 days) with changed paragraphs and `diff_url`, filtered by `pages`, `prefix`, or `pattern`. | Reads | 1 |
| `watch_page` | Register an HTTPS webhook callback for edits to a `page`, `prefix`, or `pattern`. **Ask the user before calling.** | Writes | Free to create (1 per alert) |
| `get_key` | Start an email approval flow to issue a free API key (1,000 searches/month). **Ask the user for their email before calling; never guess it.** | Writes | Free |

## Rules for every answer

1. **Ground every claim in returned text.** Quote or closely paraphrase only
   what the returned passages, infobox facts, or tables say. Never fill gaps
   from memory without explicitly saying so.
2. **Respect "no answer".** If `answer_question` returns `answered: false` or
   `search_wikipedia` returns empty `results`, retry once with clearer terms if
   helpful, and otherwise state clearly that Wikipedia did not cover it rather
   than guessing.
3. **Cite exact revisions and license.** Link every source using its exact
   revision permalink (`[Title](permalink)`) and note Wikipedia **CC BY-SA 4.0**
   attribution.
4. **Pick the right tool.** Prefer `search_wikipedia` (cost 1) when you can read
   paragraphs directly, `get_pages` / `get_page_facts` / `get_page_tables` when
   you already know the page title, and `answer_question` (cost 5) when the user
   wants a crisp cited answer or batch claim verification (`checks`).
5. **Confirm before side effects.** Never call `watch_page` or `get_key` unless
   the user explicitly asks for a webhook watch or a new API key.

## Connection and authentication

This package registers the `wikivectors` MCP server over Streamable HTTP at
`https://wikivectors.com/mcp/connect` using OAuth 2.1 + PKCE + Dynamic Client
Registration by default. Run `/mcp login wikivectors` once inside Pi and approve
the sign-in email link (1,000 free searches/month, no credit card). For headless
or CI runs, set `WIKIVECTORS_API_KEY` (or `WIKIVECTORS_KEY`) to connect directly
to `https://wikivectors.com/mcp`, or set `WIKIVECTORS_KEYLESS=1` for zero-sign-in
free tries on search and page lookups.
