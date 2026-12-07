---
name: riktig-refactor
description: Use the sibling RiktigRefactor.TypeScript CLI for behavior-preserving TypeScript refactors in Approvals.NodeJS, especially extracting a named module-level helper in small, verified steps.
---

# Refactor with RiktigRefactor

Run from the Approvals.NodeJS root. The sibling checkout is `../RiktigRefactor.TypeScript`. Read its [CLI guide](../../../../RiktigRefactor.TypeScript/docs/command-line.md) for the operation you need. If the CLI is missing, check the sibling README for build instructions and obtain permission if building requires writes outside the workspace.

## Run a transformation

1. Check `git status --short` and identify the behavior and tests the change must preserve.
1. Find the current selection or symbol with numbered source lines. The CLI uses 1-based lines and columns. For expression selections, put `--to` immediately after the last character of the expression. Use `--workspace tsconfig.json` and `--file` relative to the repo root.
1. Run the operation without `--apply` to preview it. Inspect the diff, then repeat with `--apply`. If it refuses, check the refusal code and correct any range or symbol mistake. If the operation remains unsupported, report the limitation and use only a small manual step with clear, verifiable behavior.
1. Review the resulting diff and run `./quick_check.sh` after each refactoring step. When the user requests commits as you go, commit each verified step using `node tools/create_message.ts` and keep unrelated staged changes out of the commit. See [QuickCheck.md](../../../InternalDocuments/QuickCheck.md) and [commit notation](../../../InternalDocuments/commit_notation.md) for the repo checks and conventions.

## Extract a named module-level helper

The CLI supports this extraction as a sequence.

1. Preview and apply `node ../RiktigRefactor.TypeScript/dist/src/cli.js extract-iife --workspace tsconfig.json --file path/to/file.ts --from LINE:COLUMN --to LINE:COLUMN` to extract the expression into a parameterized, immediately invoked function.
1. Convert the generated arrow into a named local function declaration and call it at the original site. Preserve the expression and argument order. Give the helper parameter types it can use at module scope and use names that pass the repo's `no-shadow` rule. The CLI's `rename` operation can update each parameter and its references. Verify this step before moving the helper.
1. Preview and apply `node ../RiktigRefactor.TypeScript/dist/src/cli.js move-to-module-level --workspace tsconfig.json --file path/to/file.ts --at LINE:COLUMN` with the cursor on the local function's name. Inspect the diff and verify the moved helper.

For the combination printer in `lib/Utilities/Printers.ts`, extract only the row template. The callback and its error handling belong in `print`, with formatting outside the `try/catch`.
