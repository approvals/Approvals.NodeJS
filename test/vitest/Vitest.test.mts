import path from "path";

import { describe, expect, test } from "vitest";

import { Options } from "../../lib/Core/Options.js";
import {
  verify,
  verifyAllAsync,
  verifyAll,
  verifyAsJson,
} from "../../lib/Providers/Vitest/VitestApprovals.js";
import { getVitestNamer } from "../../lib/Providers/Vitest/VitestNamer.js";

describe("VitestApprovals", () => {
  test("verify", () => {
    verify("Hello From Approvals.");
  });

  test("verifyAsJson", () => {
    verifyAsJson({ name: "fred", age: 30 });
  });

  test("verifyAll", () => {
    verifyAll("Squared", [1, 2, 3], (n) => `${n} => ${n * n}`);
  });

  // begin-snippet: vitest_verify_all_async
  test("verifyAllAsync", async () => {
    await verifyAllAsync("Squared", [1, 2, 3], async (n) => {
      const square = await Promise.resolve(n * n);
      return `${n} => ${square}`;
    });
  });
  // end-snippet

  test("waits for each row before verifying once", async () => {
    let release!: (row: string) => void;
    const first = new Promise<string>((resolve) => {
      release = resolve;
    });
    const events: string[] = [];
    const options = new Options().withScrubber((text) => {
      events.push("verify");
      return text;
    });
    const result = verifyAllAsync(
      "",
      ["one", "two"],
      (item) => {
        events.push(item);
        return item === "one" ? first : item;
      },
      options,
    );
    expect(events).toEqual(["one"]);
    release("ONE");
    await result;
    expect(events).toEqual(["one", "two", "verify"]);
  });

  test("uses default indices", async () => {
    await verifyAllAsync("", ["one", "two"]);
  });

  test("keeps the header for an empty list", async () => {
    await verifyAllAsync("Empty", []);
  });

  test.each(["throw", "reject"])("stops on formatter %s", async (failure) => {
    const error = new Error("format failed");
    const events: string[] = [];
    const options = new Options().withScrubber((text) => {
      events.push("verify");
      return text;
    });
    const result = verifyAllAsync(
      "",
      ["one", "two", "three"],
      (item) => {
        events.push(item);
        if (item === "one") {
          return item;
        }
        if (failure === "throw") {
          throw error;
        }
        return Promise.reject(error);
      },
      options,
    );
    await expect(result).rejects.toBe(error);
    expect(events).toEqual(["one", "two"]);
  });

  test("rejects when verification fails", async () => {
    const error = new Error("scrub failed");
    const options = new Options().withScrubber(() => {
      throw error;
    });
    await expect(verifyAllAsync("", [1], undefined, options)).rejects.toBe(
      error,
    );
  });

  it("should use single separator", () => {
    expect(path.basename(getVitestNamer().getApprovedFile("txt"))).toBe(
      "Vitest.test.VitestApprovals_should_use_single_separator.approved.txt",
    );
  });
});
