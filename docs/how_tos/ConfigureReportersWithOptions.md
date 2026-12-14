<a id="top"></a>

# How to Configure Reporters with Options

<!-- toc -->
## Contents

  * [Why Configure Reporters](#why-configure-reporters)
  * [How to Select a Reporter](#how-to-select-a-reporter)
  * [Load reporters asynchronously](#load-reporters-asynchronously)
    * [Use the Approvals configuration](#use-the-approvals-configuration)
  * [See Also](#see-also)<!-- endToc -->

## Why Configure Reporters

If you want to view failures in different ways, such as with different diff tools.

## How to Select a Reporter

At the moment, you need to take advantage of the `ConfigModifier` in `Options`.

Here is an example.

<!-- snippet: configure-reporter-with-options -->
<a id='snippet-configure-reporter-with-options'></a>
```mjs
const configModifier = (c) => {
    c.reporters = [new JestReporter(), "BeyondCompare"];
    return c;
};
let options = new Options();
options = options.withConfig(configModifier);
verify("Hello", options);
```
<sup><a href='/test/jest/Providers/JestReporter.test.mjs#L18-L26' title='Snippet source file'>snippet source</a> | <a href='#snippet-configure-reporter-with-options' title='Start of snippet'>anchor</a></sup>
<a id='snippet-configure-reporter-with-options-1'></a>
```mts
const configModifier: ConfigModifier = (c) => {
  c.reporters = [new JestReporter(), "BeyondCompare"];
  return c;
};
let options = new Options();
options = options.withConfig(configModifier);

verify("Hello", options);
```
<sup><a href='/test/jest/Providers/JestReporter.test.mts#L22-L31' title='Snippet source file'>snippet source</a> | <a href='#snippet-configure-reporter-with-options-1' title='Start of snippet'>anchor</a></sup>
<a id='snippet-configure-reporter-with-options-2'></a>
```mjs
let configModifier = (c) => {
    c.reporters = [new JestReporter(), "BeyondCompare"];
    return c;
};
let options = new Options();
options = options.withConfig(configModifier);
verify("Hello", options);
```
<sup><a href='/test/Providers/Jest/JestReporter.test.mjs#L8-L16' title='Snippet source file'>snippet source</a> | <a href='#snippet-configure-reporter-with-options-2' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

**Note** when passing in multiple reporters, it will use the first one that works on your system.

## Load reporters asynchronously

When you supply your own namer and writer, import `* as FileApprover` from
`@approval-tests/approvals/lib/FileApprover.js` and await `verifyAsync`.
The factory runs only for a missing approval or mismatched files. File I/O
remains synchronous. Even with the silent `DoNothing` reporter, a failed
comparison rejects the returned promise.

This test uses a relative import. In your project, use
`@approval-tests/approvals/lib/Reporting/ReporterFactory.js` for the dynamic import.

<!-- snippet: file_approver_verify_async -->
<a id='snippet-file_approver_verify_async'></a>
```mts
async function verifyFile(fileNamer: Namer, fileWriter: StringWriter) {
  await FileApprover.verifyAsync(fileNamer, fileWriter, async () => {
    const { ReporterFactory } =
      await import("../../lib/Reporting/ReporterFactory.js");
    return [ReporterFactory.loadReporter("DoNothing")];
  });
}
```
<sup><a href='/test/mocha/FileApproverTests.mts#L211-L219' title='Snippet source file'>snippet source</a> | <a href='#snippet-file_approver_verify_async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

### Use the Approvals configuration

Import `verifyWithControlAsync` from `@approval-tests/approvals` to merge
your overrides with the current configuration. Here, `loadReporters` is a
function returning a reporter array or a promise for one. It runs only if the
comparison fails. To use the configured reporters, including the front-loaded
reporter, omit the factory or pass `null` in its place.

<!-- snippet: verify_with_control_async -->
<a id='snippet-verify_with_control_async'></a>
```mts
async function verifyFile(fileNamer: Namer, fileWriter: StringWriter) {
  await verifyWithControlAsync(fileNamer, fileWriter, loadReporters, {
    forceApproveAll: false,
    maxLaunches: 42,
  });
}
```
<sup><a href='/test/mocha/VerifyWithControlAsyncTests.mts#L54-L61' title='Snippet source file'>snippet source</a> | <a href='#snippet-verify_with_control_async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

## See Also

- [Available Reporters](https://github.com/approvals/Approvals.NodeJS#built-in-reporters)
- [Options](../reference/Options.md)
- [Reporters](../reference/Reporters.md)

---

[Back to User Guide](/doc/README.md#top)
