---
description: Ask current English Wikipedia and get a cited answer (or No answer)
argument-hint: "<question>"
---
Use the WikiVectors MCP tool `answer_question` (on server `wikivectors`) to answer the user's question from current English Wikipedia.

Rules:
- If `answered` is `true`, lead with the concise `answer`, then give brief supporting detail grounded strictly in `sources`.
- If `answered` is `false`, do not guess from memory. You may run one `search_wikipedia` call if clearer keywords help; otherwise state clearly that Wikipedia did not cover it.
- Cite every source with its exact Wikipedia revision link (`[Title](permalink)`) and include **Wikipedia (CC BY-SA 4.0)** attribution.

Question: $ARGUMENTS
