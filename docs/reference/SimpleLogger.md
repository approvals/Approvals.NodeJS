# SimpleLogger approvals in Jest

Import these helpers from `@approval-tests/approvals/lib/Utilities/Logger/SimpleLoggerApprovals.js`.

| Helper                                              | Callback              |
| --------------------------------------------------- | --------------------- |
| `verifySimpleLogger(testName, code, options?)`      | `() => void`          |
| `verifySimpleLoggerAsync(testName, code, options?)` | `() => Promise<void>` |

Both helpers register a Jest test named by the string `testName` and return
`void`. Each test starts a fresh log capture and passes the captured text
and optional [Options](Options.md) to the Jest verifier.

The async helper waits for the callback to finish. If it throws or rejects,
Jest receives the original error and the partial log is never verified.

[How to verify async logs in Jest](../how_tos/VerifyAsyncLogs.md)
