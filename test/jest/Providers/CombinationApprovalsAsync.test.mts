import {
  afterAll,
  afterEach,
  beforeAll,
  expect,
  jest,
  test,
} from "@jest/globals";

import { configure, reset } from "../../../lib/config.js";
import { FileApprover } from "../../../lib/FileApprover.js";
import { verifyAllCombinationsAsync } from "../../../lib/Providers/Jest/CombinationApprovals.js";

beforeAll(() => {
  configure({ appendEOL: false, forceApproveAll: false });
});
afterEach(() => {
  jest.restoreAllMocks();
});
afterAll(() => reset());

test("async combinations in Cartesian order", async () => {
  let releaseFirstResult!: () => void;
  const firstResult = new Promise<void>((resolve) => {
    releaseFirstResult = resolve;
  });
  const verify = jest.spyOn(FileApprover, "verify");
  const calls: [number, string][] = [];

  const verification = verifyAllCombinationsAsync(
    async (number, letter) => {
      calls.push([number, letter]);
      await firstResult;
      return `${letter.toUpperCase()}${number.toFixed(0)}`;
    },
    [1, 2],
    ["a", "b"],
  );

  expect(calls).toEqual([[1, "a"]]);
  expect(verify).not.toHaveBeenCalled();
  releaseFirstResult();
  await verification;
  expect(calls).toEqual([
    [1, "a"],
    [1, "b"],
    [2, "a"],
    [2, "b"],
  ]);
  expect(verify).toHaveBeenCalledTimes(1);
});

test("async combinations with mixed results", async () => {
  await verifyAllCombinationsAsync(
    (input) => {
      switch (input) {
        case "rejected":
          return Promise.reject(new Error("rejected result"));
        case "thrown":
          throw new Error("thrown result");
        case "fulfilled":
          return Promise.resolve("resolved value");
        default:
          return "plain value";
      }
    },
    ["plain", "rejected", "thrown", "fulfilled"],
  );
});

test("async combinations with an empty dimension", async () => {
  const callback = jest.fn((_number: number, _letter: string) => "unused");
  await verifyAllCombinationsAsync(callback, [1, 2], []);
  expect(callback).not.toHaveBeenCalled();
});

test("async combinations with zero dimensions", async () => {
  const callback = jest.fn(() => Promise.resolve("no inputs"));
  await verifyAllCombinationsAsync(callback);
  expect(callback.mock.calls).toEqual([[]]);
});

test("async combinations reject on verification failure", async () => {
  const error = new Error("could not verify approval");
  jest.spyOn(FileApprover, "verify").mockImplementation(() => {
    throw error;
  });
  await expect(verifyAllCombinationsAsync(() => "value")).rejects.toBe(error);
});

test("async combinations reject on formatting failure", async () => {
  const error = new Error("could not format result");
  const value = {
    toString() {
      throw error;
    },
  };
  const verify = jest.spyOn(FileApprover, "verify");
  await expect(verifyAllCombinationsAsync(() => value)).rejects.toBe(error);
  expect(verify).not.toHaveBeenCalled();
});

// begin-snippet: AsyncCombinationsStartingPoint
test("async combinations starter", async () => {
  await verifyAllCombinationsAsync(
    async (letter, number) => `${letter.toUpperCase()}${number.toFixed(0)}`,
    ["a", "b"],
    [1, 2],
  );
});
// end-snippet
