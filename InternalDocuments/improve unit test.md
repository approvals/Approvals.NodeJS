# Improve a unit test

## Checklist

- [ ] Describe the existing test in plain English using Given, When, Then.
- [ ] Ask which outcomes matter to the caller. Resolve any uncertainty before removing assertions.
- [ ] Rewrite the scenario to include only those outcomes and the conditions needed to demonstrate them.
- [ ] Name the test after the behavior the caller expects.
- [ ] Translate the scenario into code, one line of English per line of test code.
- [ ] Read the test and its expected output together. Can you understand the scenario without opening a helper?
- [ ] Run `./quick_check.sh` after each refactoring step.

## Rules

- Keep the inputs, action, and expected outcome visible.
- Give helpers names that match the English. Hide setup mechanics inside them.
- Assert internal timing, call counts, or execution order only when the contract requires them.
- Let the approved output express the Then when it tells the whole story.
- Preserve distinct failure cases and check what the caller receives.
