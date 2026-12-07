# Feature Development Process

Build every commit message with `node tools/create_message.ts <risk> <intention> "<description>"`.
See the [commit notation](commit_notation.md) for the allowed risk and intention values.

1. **Micro feature spec**
   - Write a short spec in `InternalDocuments/micro_features/`.
   - Commit the spec and stop for review.

1. **Tests and code**
   - Write tests first in the relevant suite under `test/mocha`, `test/jest`, or `test/vitest`.
   - Let the tests drive the design. Add seams that let you test the relevant logic directly.
   - Run `./quick_check.sh` after each refactoring step and `./build_and_test.sh` before submitting the feature.
   - Commit in small, passing steps.
   - Apply [Unit test guidelines](./unit_test_style.md) to the tests.

1. **User docs**
   - Add a how-to in `docs/how_tos/` and a reference page in `docs/reference/` if needed.
   - Mark examples in tests with `begin-snippet` and `end-snippet` and reference them from the docs with
     `snippet` markers. Run `mdsnippets .` from the repo root if regenerating locally. The
     [Markdown snippets workflow](../.github/workflows/updateMarkdown.yml) regenerates them on push.
   - Link new pages from the relevant section of the [docs index](../docs/README.md).
   - Commit the documentation.

1. **GitHub issues**
   - Review related issues, respond with the outcome, and close issues that the feature resolves.

1. **Release**
   - Draft the release notes in chat.
   - Follow the [release process in CONTRIBUTING.md](../CONTRIBUTING.md#how-to-release-a-new-version).

Adapted from the [Go ApprovalTests feature development process](https://github.com/approvals/go-approval-tests/blob/main/internal_documentation/feature_development.process.md).
