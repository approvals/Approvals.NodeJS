import { Options } from "../../Core/Options";
import { verify } from "../../Providers/Jest/JestApprovals";

import { SimpleLogger } from "./SimpleLogger";

export function verifySimpleLogger(
  testName: string,
  code: () => void,
  options?: Options,
) {
  test(testName, () => {
    const output = SimpleLogger.logToString();
    code();
    verify(output, options);
  });
}

export function verifySimpleLoggerAsync(
  testName: string,
  code: () => Promise<void>,
  options?: Options,
): void {
  test(testName, () =>
    runSimpleLoggerAsync(code, (output) => verify(output, options)),
  );
}

/** @internal */
export async function runSimpleLoggerAsync(
  code: () => Promise<void>,
  verifyOutput: (output: string) => void,
): Promise<void> {
  const output = SimpleLogger.logToString();
  await code();
  verifyOutput(output.toString());
}
