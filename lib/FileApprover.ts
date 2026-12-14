import fs from "fs";

import { Config } from "./config";
import { Namer } from "./Core/Namer";
import { Reporter } from "./Core/Reporter";
import { Writer } from "./Core/Writer";
import { ApprovedFileLog } from "./Logs/ApprovedFileLog";
import { FailedFileLog } from "./Logs/FailedFileLog";
import { ReporterLoader } from "./Reporting/ReporterFactory";
import { yellowText } from "./Utilities/ConsoleUtils";

function normalizeLineEndings(value: string): string {
  return value.replace(/(?:\r\n|\r|\n)/g, "\n");
}

export type AsyncReporterLoader = () => Reporter[] | Promise<Reporter[]>;

function assertRequiredArguments(
  namer: Namer,
  writer: Writer,
  reporterFactory: AsyncReporterLoader,
): void {
  const missing = [
    !namer ? "namer" : null,
    !writer ? "writer" : null,
    !reporterFactory ? "reporterFactory" : null,
  ].filter(Boolean);
  if (missing.length > 0) {
    throw new Error(`Missing required arguments: ${missing.join(", ")}.`);
  }
}

interface Failure {
  approvedFileName: string;
  receivedFileName: string;
  msg: string;
}

function reportFailure(
  { approvedFileName, receivedFileName, msg }: Failure,
  allReporters: Reporter[],
  options: Partial<Config>,
): never {
  const reporter = allReporters.find((r) => r.canReportOn(receivedFileName));
  if (!reporter) {
    throw new Error(
      `No compatible reporter found in configured list [${allReporters.map((r) => r.name).join(", ")}] for: ${receivedFileName}`,
    );
  }
  try {
    reporter.report(approvedFileName, receivedFileName, options);
  } catch (ex) {
    const reporterError = `Error raised by reporter [${reporter.name}]: ${ex}`;
    throw new Error(
      `${reporterError}\n${msg}\nApproved: ${approvedFileName}\nReceived: ${receivedFileName}`,
    );
  }
  throw new Error(msg);
}

function compareFiles(
  namer: Namer,
  writer: Writer,
  options: Partial<Config>,
): Failure | undefined {
  const approvedFileName = namer.getApprovedFile(writer.getFileExtension());
  const receivedFileName = namer.getReceivedFile(writer.getFileExtension());
  FailedFileLog.touch();
  ApprovedFileLog.log(approvedFileName);
  writer.write(receivedFileName);

  if (options.forceApproveAll) {
    console.log(yellowText(`WARNING: Force approving: ${approvedFileName}`));
    writer.write(approvedFileName);
  }

  function failure(msg: string): Failure {
    FailedFileLog.log(approvedFileName, receivedFileName);
    return { approvedFileName, receivedFileName, msg };
  }

  if (!fs.existsSync(approvedFileName)) {
    return failure(`Approved file does not exist: ${approvedFileName}`);
  }

  let approvedFileContents = fs.readFileSync(approvedFileName, "utf8") || "";
  let receivedFileContents = fs.readFileSync(receivedFileName, "utf8") || "";

  if (options.stripBOM) {
    approvedFileContents = approvedFileContents.replace(/^\uFEFF/, "");
    receivedFileContents = receivedFileContents.replace(/^\uFEFF/, "");
  }

  if (
    options.failOnLineEndingDifferences &&
    approvedFileContents !== receivedFileContents
  ) {
    return failure("Files do not match.");
  }

  const approvedFileBufferNormalized =
    normalizeLineEndings(approvedFileContents);
  const receivedFileBufferNormalized =
    normalizeLineEndings(receivedFileContents);

  if (approvedFileBufferNormalized !== receivedFileBufferNormalized) {
    return failure("Files do not match.");
  }

  fs.unlinkSync(receivedFileName);

  (process.emit as Function)("approvalFileApproved", approvedFileName);
}

export class FileApprover {
  static verify(
    namer: Namer,
    writer: Writer,
    reporterFactory: ReporterLoader,
    options?: Partial<Config>,
  ): void {
    assertRequiredArguments(namer, writer, reporterFactory);
    options = options || {};
    const failure = compareFiles(namer, writer, options);
    if (failure) {
      reportFailure(failure, reporterFactory(), options);
    }
  }

  static async verifyAsync(
    namer: Namer,
    writer: Writer,
    reporterFactory: AsyncReporterLoader,
    options?: Partial<Config>,
  ): Promise<void> {
    assertRequiredArguments(namer, writer, reporterFactory);
    options = options || {};
    const failure = compareFiles(namer, writer, options);
    if (failure) {
      reportFailure(failure, await reporterFactory(), options);
    }
  }
}

export function verify(
  namer: Namer,
  writer: Writer,
  reporterFactory: () => Reporter[],
  options?: Partial<Config>,
): void {
  FileApprover.verify(namer, writer, reporterFactory, options);
}

export const verifyAsync = FileApprover.verifyAsync;
