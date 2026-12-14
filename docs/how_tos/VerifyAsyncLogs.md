# How to verify async logs in Jest

Register the test in your Jest file or inside a `describe` block.
`verifySimpleLoggerAsync` calls `test` for you. Await the work that produces
log messages inside the callback so the approval includes all of them.

```ts
import { SimpleLogger } from "@approval-tests/approvals/lib/Utilities/Logger/SimpleLogger.js";
import { verifySimpleLoggerAsync } from "@approval-tests/approvals/lib/Utilities/Logger/SimpleLoggerApprovals.js";
```

<!-- snippet: verify_simple_logger_async -->

<a id='snippet-verify_simple_logger_async'></a>

```mts
verifySimpleLoggerAsync("loading a message", async () => {
  SimpleLogger.message("Loading");
  const message = await Promise.resolve("Hello");
  SimpleLogger.message(message);
});
```

<sup><a href='/test/jest/Utilities/Logger/SimpleLogger.test.mts#L41-L47' title='Snippet source file'>snippet source</a> | <a href='#snippet-verify_simple_logger_async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

The approved file contains both messages in order.

```text
message: Loading
message: Hello
```

See the [SimpleLogger reference](../reference/SimpleLogger.md) for options and error handling.
