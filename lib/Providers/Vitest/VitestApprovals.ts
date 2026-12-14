import { getConfig, verifyWithControl } from "../../Approvals";
import { Options } from "../../Core/Options";
import { StringWriter } from "../../StringWriter";
import {
  printArray,
  printArrayAsync,
  printJson,
} from "../../Utilities/Printers";
import { isFrameworkAvailable } from "../OptionalFramework";

import { getVitestNamer } from "./VitestNamer";

export function verify(sut: any, options?: Options): void {
  if (!isFrameworkAvailable("vitest")) {
    return;
  }
  options = options || new Options();
  options = options.withNamer(getVitestNamer());
  const config = options.getConfig(getConfig());
  const scrubbed = options.scrub(`${sut}`);
  const writer = new StringWriter(
    config,
    scrubbed,
    options.forFile().getFileExtension(),
  );
  const namer = options.getNamer();
  verifyWithControl(namer, writer, null, config);
}

export function verifyAsJson(data: any, options?: Options): void {
  const text = printJson(data);
  options = options || new Options();
  options = options.forFile().withFileExtension(".json");
  verify(text, options);
}

export function verifyAll<T>(
  header: string,
  list: T[],
  formatter?: (element: T) => string,
  options?: Options,
): void {
  const text = printArray(header, list, formatter);
  verify(text, options);
}

export async function verifyAllAsync<T>(
  header: string,
  list: T[],
  formatter?: (element: T) => string | Promise<string>,
  options?: Options,
): Promise<void> {
  if (!formatter) {
    return verifyAll(header, list, undefined, options);
  }
  verify(await printArrayAsync(header, list, formatter), options);
}
