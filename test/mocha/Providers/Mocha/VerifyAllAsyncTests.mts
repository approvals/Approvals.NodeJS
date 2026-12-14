import assert from "assert";
import { setImmediate } from "node:timers/promises";

import { Options } from "../../../../lib/Core/Options.js";
import {
  setNamer,
  verifyAllAsync,
} from "../../../../lib/Providers/Mocha/MochaApprovals.js";

describe("verifyAllAsync", function () {
  beforeEach(function () {
    setNamer(this);
  });

  // begin-snippet: mocha_verify_all_async
  it("approves squares", async function () {
    await verifyAllAsync("Squared", [1, 2, 3], async (n) => {
      const square = await Promise.resolve(n * n);
      return `${n} => ${square}`;
    });
  });
  // end-snippet

  it("waits for each row before continuing", async function () {
    const events: string[] = [];
    const options = new Options().withScrubber((text) => {
      events.push("verify");
      return text.toUpperCase();
    });
    function format(item: string) {
      events.push(item);
      return item === "one" ? setImmediate(item) : item;
    }

    const result = verifyAllAsync("", ["one", "two"], format, options);
    assert.deepStrictEqual(events, ["one"]);
    await result;
    assert.deepStrictEqual(events, ["one", "two", "verify"]);
  });

  it("uses default indices", async function () {
    await verifyAllAsync("", ["one", "two"]);
  });

  it("keeps the header for an empty list", async function () {
    await verifyAllAsync("Empty", []);
  });

  for (const failure of ["throws", "rejects"]) {
    it(`stops without verifying when the formatter ${failure}`, async function () {
      const error = new Error("format failed");
      const events: string[] = [];
      const options = new Options().withScrubber((text) => {
        events.push("verify");
        return text;
      });
      function format(item: string) {
        events.push(item);
        if (item !== "two") {
          return item;
        }
        if (failure === "throws") {
          throw error;
        }
        return Promise.reject(error);
      }

      const result = verifyAllAsync(
        "",
        ["one", "two", "three"],
        format,
        options,
      );
      await assert.rejects(result, (reason) => reason === error);
      assert.deepStrictEqual(events, ["one", "two"]);
    });
  }

  it("rejects when verification fails", async function () {
    const error = new Error("scrub failed");
    const options = new Options().withScrubber(() => {
      throw error;
    });
    const result = verifyAllAsync("", [1], undefined, options);
    await assert.rejects(result, (reason) => reason === error);
  });
});
