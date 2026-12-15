---
description: Batch fact-check 1-10 factual claims against current English Wikipedia
argument-hint: "<claims>"
---
Extract up to 10 concrete factual claims from the text below and turn them into typed `checks` (`yes_no`, `number`, `choice`, or `text`) in a single WikiVectors `answer_question` batch call (on server `wikivectors`).

Output a clear Markdown table with columns:
- **Claim**
- **Verdict** (`Supported`, `Contradicted`, or `Not covered in Wikipedia` — never guess when `answered` is `false`)
- **Evidence** (strictly from the returned passages)
- **Source** (exact Wikipedia revision link `[Title](permalink)`)

Finish with **Wikipedia (CC BY-SA 4.0)** attribution.

Claims to check: $ARGUMENTS
