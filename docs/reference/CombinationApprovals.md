<a id="top"></a>

# Combinations Approvals

<!-- toc -->
## Contents

  * [Jest async API](#jest-async-api)
  * [Links](#links)<!-- endToc -->

## Jest async API

`verifyAllCombinationsAsync(callback, ...variations)` in `@approval-tests/approvals/lib/Providers/Jest/CombinationApprovals` returns `Promise<void>`.
Each variation array supplies values for the corresponding callback parameter. The callback can return a value or a Promise.

The helper awaits each callback in Cartesian order and verifies the completed `[inputs] => result` rows once. A callback rejection or throw produces an error row and evaluation continues. An empty variation array produces zero rows. With zero variation arrays, the helper calls the callback once with no arguments. Formatting and verification failures reject the returned Promise.

The numbered helpers `verifyAllCombinations1Async` through `verifyAllCombinations9Async` require one input array per callback parameter, as indicated by the number in the helper name. They follow the same callback and error handling rules.

## Links

- [How to Test Combinations of Parameters](../how_tos/TestCombinationOfParameters.md)

---

[Back to User Guide](/doc/README.md#top)
