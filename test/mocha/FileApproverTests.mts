import assert from "assert";
import fs from "fs";

import { expect } from "chai";

import { Reporter } from "../../lib/Core/Reporter.js";
import * as FileApprover from "../../lib/FileApprover.js";
import { Namer } from "../../lib/Namer.js";
import { StringWriter } from "../../lib/StringWriter.js";

import { testDirectory } from "./testPaths.mjs";

class FailingReporter implements Reporter {
  canReportOn(/*file*/) {
    return true;
  }

  report(/*approved, received*/) {
    throw new Error("This reporter should never run");
  }

  public name = "ShouldFailCustomReporter";
}

describe("FileApprover", function () {
  describe("when two files match", function () {
    let namer;
    let reporterFactory;
    let writer;
    const config = { appendEOL: false };

    beforeEach(function () {
      const dir = testDirectory;
      const fileName = "FileApprover.should_verify_two_files_match";
      namer = new Namer(dir, fileName);
      writer = new StringWriter(config, "HELLO!");
      reporterFactory = function () {
        return [new FailingReporter()];
      };
    });

    describe("when validating arguments", function () {
      it("should validate namer (parameter 1)", function () {
        expect(function () {
          (FileApprover as any).verify(null);
        }).to.throw(Error, "namer");
      });

      it("should validate writer (parameter 2)", function () {
        expect(function () {
          (FileApprover as any).verify(namer, null);
        }).to.throw(Error, "writer");
      });

      it("should validate reporterFactory (parameter 3)", function () {
        expect(function () {
          (FileApprover as any).verify(namer, writer, null);
        }).to.throw(Error, "reporterFactory");
      });
    });

    it("should verify two files match", function () {
      FileApprover.verify(namer, writer, reporterFactory);
    });

    it("should remove the received file", function () {
      FileApprover.verify(namer, writer, reporterFactory);
      const receivedFileName = namer.getReceivedFile(writer.getFileExtension());

      assert.ok(
        !fs.existsSync(receivedFileName),
        "Received File should be deleted",
      );
    });

    it("should raise an event with the approved file name", function (done) {
      const approvedFileName = namer.getApprovedFile(writer.getFileExtension());

      process.once("approvalFileApproved", function (fileName) {
        assert.strictEqual(fileName, approvedFileName);

        done();
      });

      FileApprover.verify(namer, writer, reporterFactory);
    });

    it("should fail the approver if the writer gives something different", function () {
      writer = new StringWriter(config, "BYE");

      assert.throws(function () {
        FileApprover.verify(namer, writer, reporterFactory);
      });
    });
  });

  describe("when configuring the Byte Order Mark (BOM)", function () {
    let namer;
    let reporterFactory;
    let writer;
    let reportedFiles: string[][];
    const config = {
      appendEOL: false,
      stripBOM: true,
      normalizeLineEndingsTo: "\n",
    };

    beforeEach(function () {
      const dir = testDirectory;
      const fileName = "FileApproverTests.ByteOrderMark";
      namer = new Namer(dir, fileName);
      writer = new StringWriter(
        config,
        "\uFEFFHello Missing Byte Order Mark!\n",
      );
      reportedFiles = [];
      const recordingReporter: Reporter = {
        name: "RecordingReporter",
        canReportOn: () => true,
        report: (approved: string, received: string) => {
          reportedFiles.push([approved, received]);
        },
      };
      reporterFactory = function () {
        return [recordingReporter];
      };
    });

    it("The approved file should have a BOM", function () {
      config.stripBOM = false;
      FileApprover.verify(namer, writer, reporterFactory, config);
    });

    it("The approved file should have a BOM and the local file should not - but shouldn't matter because config says to ignore BOM", function () {
      config.stripBOM = true;
      writer = new StringWriter(config, "Hello Missing Byte Order Mark!\n");
      FileApprover.verify(namer, writer, reporterFactory, config);
    });

    it("The approved file should have a BOM and the local file should not - This should raise an exception because we should be comparing BOMs", function () {
      config.stripBOM = false;
      writer = new StringWriter(config, "Hello Missing Byte Order Mark!\n");
      expect(function () {
        FileApprover.verify(namer, writer, reporterFactory, config);
      }).to.throw();
      expect(reportedFiles.length).to.equal(1);
    });
  });
});

describe("FileApprover.verifyAsync", function () {
  const namer = new Namer(
    testDirectory,
    "FileApprover.should_verify_two_files_match",
  );
  const config = { appendEOL: false };
  const writer = new StringWriter(config, "BYE");
  const received = namer.getReceivedFile(writer.getFileExtension());

  afterEach(() => fs.rmSync(received, { force: true }));

  it("removes a matching file without loading reporters", async function () {
    const matching = new StringWriter(config, "HELLO!");
    await FileApprover.verifyAsync(namer, matching, () =>
      assert.fail("factory called"),
    );
    assert.ok(!fs.existsSync(received));
  });

  it("waits for reporters and uses the first compatible one once", async function () {
    const events: string[] = [];
    const reporter: Reporter = {
      name: "record",
      canReportOn: (file) => file === received,
      report: (approved, actual, options) => {
        assert.strictEqual(
          approved,
          namer.getApprovedFile(writer.getFileExtension()),
        );
        assert.strictEqual(actual, received);
        assert.strictEqual(options, config);
        events.push("reported");
      },
    };
    const verification = FileApprover.verifyAsync(
      namer,
      writer,
      async () => {
        events.push("loading");
        await new Promise<void>((resolve) => setImmediate(resolve));
        events.push("loaded");
        return [
          {
            ...reporter,
            canReportOn: () => false,
            report: () => assert.fail(),
          },
          reporter,
          new FailingReporter(),
        ];
      },
      config,
    );
    assert.deepStrictEqual(events, ["loading"]);
    await assert.rejects(verification, /Files do not match/);
    assert.deepStrictEqual(events, ["loading", "loaded", "reported"]);
  });

  it("loads a reporter for a missing approval", async function () {
    const missing = new Namer(testDirectory, "FileApproverTests.missing");
    // begin-snippet: file_approver_verify_async
    async function verifyFile(fileNamer: Namer, fileWriter: StringWriter) {
      await FileApprover.verifyAsync(fileNamer, fileWriter, async () => {
        const { ReporterFactory } =
          await import("../../lib/Reporting/ReporterFactory.js");
        return [ReporterFactory.loadReporter("DoNothing")];
      });
    }
    // end-snippet
    try {
      await assert.rejects(
        verifyFile(missing, writer),
        /Approved file does not exist/,
      );
    } finally {
      fs.rmSync(missing.getReceivedFile(writer.getFileExtension()), {
        force: true,
      });
    }
  });

  it("preserves factory throws and rejections", async function () {
    const error = new Error("loading failed");
    for (const factory of [
      () => {
        throw error;
      },
      () => Promise.reject(error),
    ]) {
      await assert.rejects(
        FileApprover.verifyAsync(namer, writer, factory),
        (reason) => reason === error,
      );
    }
  });

  it("rejects if no reporter is compatible", async function () {
    await assert.rejects(
      FileApprover.verifyAsync(namer, writer, () => []),
      /No compatible reporter/,
    );
  });

  it("includes the comparison failure when a reporter throws", async function () {
    await assert.rejects(
      FileApprover.verifyAsync(namer, writer, async () => [
        new FailingReporter(),
      ]),
      /ShouldFailCustomReporter.*\nFiles do not match/,
    );
  });
});
