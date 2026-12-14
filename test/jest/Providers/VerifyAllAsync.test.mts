import assert from "assert";
import { setImmediate } from "node:timers/promises";

import { describe, test } from "@jest/globals";

import { Options } from "../../../lib/Core/Options.js";
import { verifyAllAsync } from "../../../lib/Providers/Jest/JestApprovals.js";

describe("verifyAllAsync", () => {
  // begin-snippet: jest_verify_all_async
  test("approves squares", async () => {
    await verifyAllAsync("Squared", [1, 2, 3], async (n) => {
      const square = await Promise.resolve(n * n);
      return `${n} => ${square}`;
    });
  });
  // end-snippet

  test("waits for each row before continuing", async () => {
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

  test("uses default indices", async () => {
    await verifyAllAsync("", ["one", "two"]);
  });

  test("keeps the header for an empty list", async () => {
    await verifyAllAsync("Empty", []);
  });

  for (const failure of ["throws", "rejects"]) {
    test(`stops without verifying when the formatter ${failure}`, async () => {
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

  test("rejects when verification fails", async () => {
    const error = new Error("scrub failed");
    const options = new Options().withScrubber(() => {
      throw error;
    });
    const result = verifyAllAsync("", [1], undefined, options);
    await assert.rejects(result, (reason) => reason === error);
  });
});
