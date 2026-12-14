import assert from "assert";
import fs from "fs";

import { verifyWithControlAsync } from "../../lib/Approvals.js";
import { Reporter } from "../../lib/Core/Reporter.js";
import { Namer } from "../../lib/Namer.js";
import { StringWriter } from "../../lib/StringWriter.js";

import { testDirectory } from "./testPaths.mjs";

describe("verifyWithControlAsync", function () {
  const namer = new Namer(
    testDirectory,
    "FileApprover.should_verify_two_files_match",
  );
  const writer = new StringWriter({ appendEOL: false }, "BYE");
  const received = namer.getReceivedFile(writer.getFileExtension());
  const options = { forceApproveAll: false, maxLaunches: 42 };
  const events: string[] = [];
  const reporter: Reporter = {
    name: "record",
    canReportOn: () => true,
    report: (_approved, _received, config) => {
      assert.strictEqual(config?.maxLaunches, 42);
      assert.strictEqual(typeof config?.EOL, "string");
      events.push("reported");
    },
  };

  afterEach(() => {
    events.length = 0;
    fs.rmSync(received, { force: true });
  });

  it("skips the factory on a match", async function () {
    const matching = new StringWriter({ appendEOL: false }, "HELLO!");
    await verifyWithControlAsync(
      namer,
      matching,
      () => assert.fail("unexpected factory call"),
      options,
    );
    assert.ok(!fs.existsSync(received));
  });

  it("awaits a custom factory before reporting with merged options", async function () {
    async function loadReporters() {
      events.push("loading");
      await new Promise<void>((resolve) => setImmediate(resolve));
      events.push("loaded");
      return [reporter];
    }

    // begin-snippet: verify_with_control_async
    async function verifyFile(fileNamer: Namer, fileWriter: StringWriter) {
      await verifyWithControlAsync(fileNamer, fileWriter, loadReporters, {
        forceApproveAll: false,
        maxLaunches: 42,
      });
    }
    // end-snippet
    const pending = verifyFile(namer, writer);
    assert.deepStrictEqual(events, ["loading"]);
    await assert.rejects(pending, /Files do not match/);
    assert.deepStrictEqual(events, ["loading", "loaded", "reported"]);
  });

  it("accepts a synchronous factory", async function () {
    await assert.rejects(
      verifyWithControlAsync(namer, writer, () => [reporter], options),
      /Files do not match/,
    );
    assert.deepStrictEqual(events, ["reported"]);
  });

  it("uses the front-loaded reporter before configured reporters", async function () {
    await assert.rejects(
      verifyWithControlAsync(namer, writer, null, {
        ...options,
        frontLoadedReporter: reporter,
        reporters: ["DoNothing"],
      }),
      /Files do not match/,
    );
    assert.deepStrictEqual(events, ["reported"]);
  });

  it("propagates factory errors unchanged", async function () {
    const error = new Error("loading failed");
    for (const factory of [
      () => {
        throw error;
      },
      () => Promise.reject(error),
    ]) {
      await assert.rejects(
        verifyWithControlAsync(namer, writer, factory, options),
        (reason) => reason === error,
      );
    }
  });
});
