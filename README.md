# NEXUS ENHANCEMENT LEDGER

Append a record with `node ledger.mjs append "description" [ledger.jsonl]`. Verify the chain with `node ledger.mjs verify [ledger.jsonl]`. Records are JSONL entries linked by SHA-256; the CLI deliberately exposes no edit or delete operation.

## Runtime requirements

- Node.js 20 or newer
- No third-party runtime dependencies

## Scope and safety

This repository starts with a small executable baseline. Integrations must be added behind explicit interfaces, validated inputs, least-privilege credentials, and reproducible tests. No secrets belong in source control.
