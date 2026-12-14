# Create an async function

If the only function that is passed in is a scrubber, skip. Otherwise:

- [ ] Pick the last entry in the [async API inventory](../test/mocha/AsyncApiTests.Async_API.lists_verify_functions_missing_async_counterparts.approved.txt).
- [ ] Follow the [feature process](feature_development.process.md). Commit a micro spec and pause for review.
- [ ] Write failing tests for callback timing, results, and errors.
  - [ ] Read and apply [Unit tests style](./unit_test_style.md)
- [ ] Add the `Async` counterpart. Preserve synchronous behavior.
- [ ] Run `./quick_check.sh` after each refactoring step.
- [ ] Confirm only the selected entry disappeared. Recheck affected tests with automatic approval off.
- [ ] Commit the code and tests. Document a tested example and commit the docs.
- [ ] Run `./build_and_test.sh` and draft the release note.
