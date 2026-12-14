# Async SimpleLogger approvals

Add `verifySimpleLoggerAsync(testName, code, options?)` to
`lib/Utilities/Logger/SimpleLoggerApprovals.ts`. Like `verifySimpleLogger`,
it registers a Jest test synchronously and returns void. The registered test
starts a fresh log capture, runs `code` once, awaits its completion, then
verifies the full log once with the supplied options.

## Acceptance tests

- Approve messages logged before and after an await in order.
- If the callback throws or rejects, fail the Jest test with the original
  error and skip verification of the partial log.
- Keep existing synchronous logger approvals unchanged. Only the final
  `verifySimpleLogger` entry disappears from the async API inventory.
