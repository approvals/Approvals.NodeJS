# Jest verifyAllCombinations1Async

Add `verifyAllCombinations1Async` to Jest's combination approvals. It accepts the same
typed input array and callback as `verifyAllCombinations1` and returns
`Promise<void>`. Keep the synchronous helper unchanged.

- Delegate to `verifyAllCombinationsAsync`. Check that each value reaches the
  callback in order and that each result resolves before the next call begins.
- Approve resolved values, rejected promises and synchronous throws in input order.
  Check that processing continues after errors and the completed output is verified once.
- Propagate verification failures and remove only the single-input entry from the inventory.
