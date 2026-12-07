# Async Combination Approvals

## Purpose

Jest users need to approve the resolved results of an asynchronous callback for every combination of inputs.
Today the synchronous helpers format each returned Promise as `[object Promise]`.
See [issue #191](https://github.com/approvals/Approvals.NodeJS/issues/191).

## Proposed API

Add `verifyAllCombinationsAsync(callback, ...variations)` to the Jest combination approvals module.
It takes one array of values per callback parameter, preserves the existing tuple-based argument inference,
and returns `Promise<void>`. In a Jest test, await the call or return its Promise.
The variadic helper handles both single-parameter and multi-parameter callbacks.
The existing variadic and numbered helpers retain their synchronous API and timing.

## Behavior

- Evaluate each combination once, awaiting each callback before starting the next. Use the existing Cartesian order
  and `[inputs] => result` row format. A callback may return a plain value or a Promise.
- Render a callback rejection or synchronous throw as an error row and continue with the next combination,
  matching the synchronous helper's treatment of thrown errors.
- An empty input dimension yields zero rows. Zero dimensions yield one call with no arguments.
- Verify the completed text once through the existing Jest verifier. Formatting and verification failures reject
  the returned Promise.

## Acceptance tests

- An awaited Jest test approves resolved values from a delayed callback in Cartesian order. Use a deferred result
  to check that the next callback and verification wait for the pending result.
- Plain returns, fulfilled Promises, rejected Promises, and synchronous throws produce the expected rows in a
  single approval. A successful row after an error confirms evaluation continues.
- Cover an empty input dimension, zero dimensions, and a verification failure. The existing synchronous Jest
  combination approvals still pass with their current approved files.
