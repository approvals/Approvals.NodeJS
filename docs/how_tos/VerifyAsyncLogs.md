# How to verify async logs in Jest

Register the test in your Jest file or inside a `describe` block.
`verifySimpleLoggerAsync` calls `test` for you. Await the work that produces
log messages inside the callback so the approval includes all of them.

```ts
import { SimpleLogger } from "@approval-tests/approvals/lib/Utilities/Logger/SimpleLogger.js";
import { verifySimpleLoggerAsync } from "@approval-tests/approvals/lib/Utilities/Logger/SimpleLoggerApprovals.js";
```

<!-- snippet: verify_simple_logger_async -->

```mts
verifySimpleLoggerAsync("loading a message", async () => {
  SimpleLogger.message("Loading");
  const message = await Promise.resolve("Hello");
  SimpleLogger.message(message);
});
```

<!-- endSnippet -->

The approved file contains both messages in order.

```text
message: Loading
message: Hello
```

See the [SimpleLogger reference](../reference/SimpleLogger.md) for options and error handling.
