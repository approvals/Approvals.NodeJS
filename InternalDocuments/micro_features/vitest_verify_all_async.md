# Vitest verifyAllAsync

Vitest users can approve a list whose formatter needs to await a result for each item.

## Proposed API

Add `verifyAllAsync<T>(header: string, list: T[], formatter?: (element: T) => string | Promise<string>, options?: Options): Promise<void>`
to VitestApprovals. Keep synchronous `verifyAll` unchanged.

## Behavior and acceptance tests

- Hold the first formatter result pending. Confirm the next call and verification wait.
  Format each item once in list order and verify the resolved text once with the supplied options.
- Compare output with `verifyAll` for mixed plain and promised strings, the default indexed
  formatter, an empty header, and an empty list.
- If the formatter throws or rejects, reject with the original error, skip remaining items,
  and never verify partial output. Propagate verification failures as rejections.
- Confirm only Vitest's `verifyAll` leaves the async API inventory.
