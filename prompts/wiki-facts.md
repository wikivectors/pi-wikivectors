---
description: Fetch structured infobox facts and wikitables for a Wikipedia page
argument-hint: "<page or entity>"
---
Look up structured Wikipedia data for the subject below using WikiVectors MCP tools (on server `wikivectors`):
1. If the name could be ambiguous, call `identify` first and accept `match.title` automatically only when `sure` is `true` (otherwise pick the intended candidate or list the options).
2. Call `get_page_facts` for infobox fields, and `get_page_tables` when tabular data is requested (fall back to `get_pages` if `status` is `none`).
3. Present the exact returned values, cite the exact Wikipedia revision link (`[Title](permalink)`), and include **Wikipedia (CC BY-SA 4.0)** attribution.

Subject: $ARGUMENTS
