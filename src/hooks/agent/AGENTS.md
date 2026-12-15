# Agent hooks

These hooks support the Copilot drawer and its workbench adapters.

## Rules

- Keep tool steps, approval queues, memory facts, and chat storage in their dedicated hooks.
- Apply changes only after approval. Check the active record and restore the workbench when persistence fails.
- Keep chat storage scoped to the user, page, and record. Clear stored conversations on sign out.
- Use authenticated server actions for writes. Keep user scope checks on the server.

See [spec 0018](../../../docs/specs/0018-agentic-ui-foundation-and-tool-calling/index.md) for the tool protocol.

_Drafted by /sync from the introducing change, worth a quick human pass._
