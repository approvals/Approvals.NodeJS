## Iron Laws

- Do not use mocking frameworks

## Golden Rules

- Tests should be approval tests
  - The resulting approval output should also tell the story of a test, so it can be understood as a standalone
- Tests should be readable
  - Each line of code should be close enough to what the English would be so that you wouldn't need documentation

The most important quality of a test is human-readability.

The code should make clear what is being tested, with exactly the right level of detail: not too much, not too little. Every detail that matters is there, and every detail that doesn't matter is hidden.

You may need to extract helper or builder methods to hide details that aren't relevant. Needing them is a hint that the code under test may want to be refactored to make this easier.

See [Improve a unit test](improve%20unit%20test.md) for the refactoring checklist.
