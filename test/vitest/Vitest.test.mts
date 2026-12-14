import { setImmediate } from "node:timers/promises";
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

  test("preserves input order in the approved output", async () => {
    const items = ["one", "two"];
    const formatter = formatOneMoreSlowlyThanTwo;
    await verifyAllAsync("", items, formatter);
  });

  test("uses default indices", async () => {
    await verifyAllAsync("", ["one", "two"]);
  });

  test("keeps the header for an empty list", async () => {
    await verifyAllAsync("Empty", []);
  });

  test.each(["throws", "rejects"] as const)(
    "rejects with the original error when the formatter %s",
    async (failure) => {
      const items = ["one", "two"];
      const error = new Error("format failed");
      const formatter = failOnTwo(failure, error);
      const result = verifyAllAsync("", items, formatter);
      await expect(result).rejects.toBe(error);
    },
  );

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

function formatOneMoreSlowlyThanTwo(item: string) {
  return item === "one" ? setImmediate("ONE") : item;
}

function failOnTwo(failure: "throws" | "rejects", error: Error) {
  return (item: string) => {
    if (item !== "two") {
      return item;
    }
    if (failure === "throws") {
      throw error;
    }
    return Promise.reject(error);
  };
}
