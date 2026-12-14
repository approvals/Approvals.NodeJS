# How to approve a list with an async formatter in Mocha, Jest, and Vitest

Import `verifyAllAsync` and await it inside your test. Return the complete text
for each row, including any labels you want in the approved file.

## Mocha

Set the approval file name from the Mocha context before each test.

```ts
import { setNamer, verifyAllAsync } from "@approval-tests/approvals/lib/Providers/Mocha/MochaApprovals.js";

beforeEach(function () {
  setNamer(this);
});
```

<!-- snippet: mocha_verify_all_async -->

```mts
it("approves squares", async function () {
  await verifyAllAsync("Squared", [1, 2, 3], async (n) => {
    const square = await Promise.resolve(n * n);
    return `${n} => ${square}`;
  });
});
```

<!-- endSnippet -->

## Jest

```ts
import { test } from "@jest/globals";
import { verifyAllAsync } from "@approval-tests/approvals/lib/Providers/Jest/JestApprovals.js";
```

<!-- snippet: jest_verify_all_async -->

```mts
test("approves squares", async () => {
  await verifyAllAsync("Squared", [1, 2, 3], async (n) => {
    const square = await Promise.resolve(n * n);
    return `${n} => ${square}`;
  });
});
```

<!-- endSnippet -->

## Vitest

```ts
import { test } from "vitest";
import { verifyAllAsync } from "@approval-tests/approvals/lib/Providers/Vitest/VitestApprovals.js";
```

<!-- snippet: vitest_verify_all_async -->

```mts
test("verifyAllAsync", async () => {
  await verifyAllAsync("Squared", [1, 2, 3], async (n) => {
    const square = await Promise.resolve(n * n);
    return `${n} => ${square}`;
  });
});
```

<!-- endSnippet -->

## Output and errors

The approved file contains the rows in input order.

```text
Squared


1 => 1
2 => 4
3 => 9
```

The formatter can return a string or a promise. Each row finishes before the
next starts. If a formatter throws or rejects, the test receives the error
and no partial list is verified.

Omit the formatter to use the same indexed rows as `verifyAll`. Pass
[Options](../reference/Options.md) as the fourth argument to customize verification.
