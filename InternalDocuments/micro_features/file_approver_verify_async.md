# FileApprover verifyAsync

Callers can load reporters asynchronously when a file comparison fails.

Add `verifyAsync(namer, writer, reporterFactory, options?): Promise<void>` to the
FileApprover module and class. The factory can return `Reporter[]` or
`Promise<Reporter[]>`. Keep synchronous verification and file I/O unchanged.

## Behavior and acceptance tests

- Share comparison, logging, cleanup and reporting with synchronous verification.
  Matching files resolve without calling the factory.
- For a missing approval or mismatch, call the factory once and wait for the
  first compatible reporter to be selected from its results. Report with the
  supplied options, then reject with the original comparison message.
- Preserve factory throws and rejections, incompatible reporter errors and
  reporter failure diagnostics.
- Remove only the FileApprover entry from the async inventory.
