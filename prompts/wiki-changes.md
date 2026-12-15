---
description: Inspect recent English Wikipedia edits and paragraph diffs (last 30 days)
argument-hint: "<page, prefix, or pattern>"
---
Use the WikiVectors MCP tool `changes_since` (and `find_titles` if needed to discover matching titles, on server `wikivectors`) to inspect recent English Wikipedia edits, moves, or deletions over the last 30 days.

Summarize each change with:
- Article title, change kind, and timestamp
- Changed paragraphs (or note when `text_changed` is `false`)
- Both `diff_url` and the page's exact revision `permalink` (`[Title](permalink)`)
- **Wikipedia (CC BY-SA 4.0)** attribution

Do not call `watch_page` unless the user explicitly asks to register a webhook watch.

Target: $ARGUMENTS
