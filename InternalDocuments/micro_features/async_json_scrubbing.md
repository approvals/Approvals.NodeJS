# Async JSON scrubbing

Add `verifyAsJSONAndScrubAsync(dirName, testName, data, scrubber, optionsOverride)`
to `lib/Approvals.ts`. It returns `Promise<void>` and accepts a scrubber that
returns a string or a Promise of a string.

Serialize the data with `stringifyKeysInOrder`, call the scrubber once, and await
its result before verifying. Preserve the existing naming and configuration
behavior. Leave the synchronous API unchanged.

## Acceptance tests

- Hold the scrubber's Promise pending and check that verification waits.
  Confirm the scrubber receives ordered JSON and only the scrubbed text is verified.
- A synchronous scrubber produces the same approval as `verifyAsJSONAndScrub`.
- A thrown or rejected scrubber error rejects the call without writing a file.
  Serialization and verification failures also reject the call.
- Run the Async API inventory test. Only `lib/Approvals.ts verifyAsJSONAndScrub`
  disappears from the approved list. The remaining entries shift down one index.
