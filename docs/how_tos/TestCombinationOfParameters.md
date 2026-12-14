<a id="top"></a>

# How to Test Combinations of Parameters

<!-- toc -->
## Contents

  * [Why use Combinations](#why-use-combinations)
    * [Cartesian product](#cartesian-product)
  * [Steps](#steps)
  * [Async callbacks in Jest](#async-callbacks-in-jest)
    * [Numbered helpers](#numbered-helpers)
  * [See Also](#see-also)<!-- endToc -->

## Why use Combinations

Combination Approvals allows you to test hundreds of calls to a function using different parameter values with just a few lines of code.

For example, you have a function that takes 3 parameters, and you want to test its behaviour with a bunch of different values for each of those parameters.

### Cartesian product

Combinations will test the Cartesian product of all possibilities for each parameter.

For example:

If you have **3 names**, **4 ages** and **5 cities**,
it will call the function being tested with all
[3 X 4 X 5] = **60 permutations** of the arguments.

## Steps

1. Copy this starter text, and adjust for the number of inputs that you have.

<!-- snippet: CombinationsStartingPoint -->
<a id='snippet-CombinationsStartingPoint'></a>
```mjs
test("CombinationsStartingPoint", () => {
    const inputs1 = ["input1.value1", "input1.value2"];
    const inputs2 = ["input2.value1", "input2.value2", "input2.value3"];
    verifyAllCombinations2((a, b) => `placeholder for ${a}, ${b}`, inputs1, inputs2);
});
```
<sup><a href='/test/jest/Providers/CombinationApprovals.test.mjs#L46-L52' title='Snippet source file'>snippet source</a> | <a href='#snippet-CombinationsStartingPoint' title='Start of snippet'>anchor</a></sup>
<a id='snippet-CombinationsStartingPoint-1'></a>
```mts
test("CombinationsStartingPoint", () => {
  const inputs1 = ["input1.value1", "input1.value2"];
  const inputs2 = ["input2.value1", "input2.value2", "input2.value3"];
  verifyAllCombinations2(
    (a, b) => `placeholder for ${a}, ${b}`,
    inputs1,
    inputs2,
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovals.test.mts#L139-L149' title='Snippet source file'>snippet source</a> | <a href='#snippet-CombinationsStartingPoint-1' title='Start of snippet'>anchor</a></sup>
<a id='snippet-CombinationsStartingPoint-2'></a>
```mjs
test("CombinationsStartingPoint", () => {
    const inputs1 = ["input1.value1", "input1.value2"];
    const inputs2 = ["input2.value1", "input2.value2", "input2.value3"];
    verifyAllCombinations2((a, b) => `placeholder for ${a}, ${b}`, inputs1, inputs2);
});
```
<sup><a href='/test/Providers/Jest/CombinationApprovals.test.mjs#L46-L52' title='Snippet source file'>snippet source</a> | <a href='#snippet-CombinationsStartingPoint-2' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

1. Modify each input container for your chosen values.
1. Make sure each input type can be converted to a string (See [Tips for Designing Strings](https://approvaltestscpp.readthedocs.io/en/latest/generated_docs/explanations/TipsForDesigningStrings.html))
1. Run it, and make sure that you have your inputs wired up correctly.

If they are wired up correctly, you will see a file that looks like this: it is the left hand side of the file that
matters at this point: all combinations of your own input values should be listed:

<!-- snippet: CombinationApprovals.test.documentation_CombinationsStartingPoint.approved.txt -->
<a id='snippet-CombinationApprovals.test.documentation_CombinationsStartingPoint.approved.txt'></a>
```txt
[input1.value1,input2.value1] => placeholder for input1.value1, input2.value1
[input1.value1,input2.value2] => placeholder for input1.value1, input2.value2
[input1.value1,input2.value3] => placeholder for input1.value1, input2.value3
[input1.value2,input2.value1] => placeholder for input1.value2, input2.value1
[input1.value2,input2.value2] => placeholder for input1.value2, input2.value2
[input1.value2,input2.value3] => placeholder for input1.value2, input2.value3
```
<sup><a href='/test/jest/Providers/CombinationApprovals.test.documentation_CombinationsStartingPoint.approved.txt#L1-L6' title='Snippet source file'>snippet source</a> | <a href='#snippet-CombinationApprovals.test.documentation_CombinationsStartingPoint.approved.txt' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

1. Implement the body of your lambda
1. Run it, and approve the output.

## Async callbacks in Jest

Import `verifyAllCombinationsAsync` from `@approval-tests/approvals/lib/Providers/Jest/CombinationApprovals`.
Pass one array of values per callback parameter. Await the call in your test or return its Promise.

<!-- snippet: AsyncCombinationsStartingPoint -->
<a id='snippet-AsyncCombinationsStartingPoint'></a>
```mts
test("async combinations starter", async () => {
  await verifyAllCombinationsAsync(
    async (letter, number) => `${letter.toUpperCase()}${number.toFixed(0)}`,
    ["a", "b"],
    [1, 2],
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L244-L252' title='Snippet source file'>snippet source</a> | <a href='#snippet-AsyncCombinationsStartingPoint' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

### Numbered helpers

When migrating a numbered Jest test, append `Async` to the helper name and await the call.
The number specifies how many input arrays to supply.

<!-- snippet: JestCombinations1Async -->
<a id='snippet-JestCombinations1Async'></a>
```mts
test("square each input", async () => {
  await verifyAllCombinations1Async(async (a) => a * a, [1, 2]);
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L475-L479' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations1Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

<!-- snippet: JestCombinations2Async -->
<a id='snippet-JestCombinations2Async'></a>
```mts
test("sum two inputs", async () => {
  await verifyAllCombinations2Async(async (a, b) => a + b, [1, 2], [2]);
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L465-L469' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations2Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

<!-- snippet: JestCombinations3Async -->
<a id='snippet-JestCombinations3Async'></a>
```mts
test("sum three inputs", async () => {
  await verifyAllCombinations3Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L450-L459' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations3Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

<!-- snippet: JestCombinations4Async -->
<a id='snippet-JestCombinations4Async'></a>
```mts
test("sum four inputs", async () => {
  await verifyAllCombinations4Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L434-L444' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations4Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

<!-- snippet: JestCombinations5Async -->
<a id='snippet-JestCombinations5Async'></a>
```mts
test("sum five inputs", async () => {
  await verifyAllCombinations5Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L417-L428' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations5Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

<!-- snippet: JestCombinations6Async -->
<a id='snippet-JestCombinations6Async'></a>
```mts
test("sum six inputs", async () => {
  await verifyAllCombinations6Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
    [6],
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L399-L411' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations6Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

<!-- snippet: JestCombinations7Async -->
<a id='snippet-JestCombinations7Async'></a>
```mts
test("sum seven inputs", async () => {
  await verifyAllCombinations7Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L380-L393' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations7Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

<!-- snippet: JestCombinations8Async -->
<a id='snippet-JestCombinations8Async'></a>
```mts
test("sum eight inputs", async () => {
  await verifyAllCombinations8Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
    [8],
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L351-L365' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations8Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

<!-- snippet: JestCombinations9Async -->
<a id='snippet-JestCombinations9Async'></a>
```mts
test("sum nine inputs", async () => {
  await verifyAllCombinations9Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
    [8],
    [9],
  );
});
```
<sup><a href='/test/jest/Providers/CombinationApprovalsAsync.test.mts#L320-L335' title='Snippet source file'>snippet source</a> | <a href='#snippet-JestCombinations9Async' title='Start of snippet'>anchor</a></sup>
<!-- endSnippet -->

## See Also

- [Combinations Approvals](../reference/CombinationApprovals.md)

---

[Back to User Guide](/doc/README.md#top)
