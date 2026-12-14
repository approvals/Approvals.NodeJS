# Jest verifyAllCombinations4Async

Add `verifyAllCombinations4Async` to Jest's combination approvals. It accepts the same
four typed input arrays and callback as `verifyAllCombinations4` and returns
`Promise<void>`. Keep the synchronous helper unchanged.

- Delegate to `verifyAllCombinationsAsync`. Check that all four arguments reach the
  callback in order and that each result resolves before the next call begins.
- Approve resolved values, rejected promises and synchronous throws in Cartesian order.
  Check that processing continues after errors and the completed output is verified once.
- Propagate verification failures and remove only the four-input entry from the inventory.
