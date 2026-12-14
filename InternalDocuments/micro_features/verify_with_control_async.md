# verifyWithControlAsync

Callers can use the configured reporters or load custom reporters asynchronously
when verifying with a custom namer and writer.

Add `verifyWithControlAsync(namer, writer, reporterFactory?, optionsOverride?): Promise<void>`
to Approvals. Keep `verifyWithControl` synchronous.

## Behavior and acceptance tests

- Merge configuration as usual. An omitted or null factory keeps the configured
  reporters and front-loaded reporter behavior.
- Delegate to `FileApprover.verifyAsync`. Matching files skip the factory.
- On failure, accept a reporter array or await a promised array before reporting
  with the merged options. Reject with the comparison error after reporting.
- Propagate factory exceptions and rejections unchanged.
- Remove only `verifyWithControl` from the async inventory.
