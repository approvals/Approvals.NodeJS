import { rmSync } from "node:fs";

import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";

import { configure, reset } from "../../../lib/config.js";
import { verifyAllCombinationsAsync } from "../../../lib/Providers/Jest/CombinationApprovals.js";
import { getJestNamer } from "../../../lib/Providers/Jest/JestNamer.js";
import { JestReporter } from "../../../lib/Providers/Jest/JestReporter.js";

beforeAll(() => {
  configure({
    appendEOL: false,
    forceApproveAll: false,
    frontLoadedReporter: new JestReporter(),
  });
});
afterAll(() => reset());

describe("Combinations", () => {
  test("verify1", async () => {
    async function binarySquare(i: number) {
      if (i === 2) {
        throw new Error("There is no 2");
      }
      return i;
    }

    const numbers = [0, 1, 2];
    await verifyAllCombinationsAsync(binarySquare, numbers);
  });

  test("verify2", async () => {
    const numbers = [0, 1, 2];
    await verifyAllCombinationsAsync(async (a, b) => a + b, numbers, numbers);
  });

  test("verify3", async () => {
    const numbers = [3, 4];
    await verifyAllCombinationsAsync(
      async (a, b, c) => a * b * c,
      numbers,
      numbers,
      numbers,
    );
  });

  test("verify4", async () => {
    const numbers = [3, 4];
    await verifyAllCombinationsAsync(
      async (a, b, c, d) => String(a) + b + c + d,
      numbers,
      numbers,
      numbers,
      numbers,
    );
  });

  test("verify5", async () => {
    await verifyAllCombinationsAsync(
      async (a, b, c, d, e) => e + d + c + b + a,
      ["a", "b"],
      ["a", "b"],
      ["c", "d"],
      ["e", "f"],
      ["g", "h", "i"],
    );
  });

  test("verify6", async () => {
    await verifyAllCombinationsAsync(
      async (a, b, c, d, e, f) => "#" + a + " " + f + e + d + c + b,
      [1, 2],
      ["a", "b"],
      ["c", "d"],
      ["e", "f"],
      ["i", "j"],
      ["g", "h"],
    );
  });

  test("verify7", async () => {
    await verifyAllCombinationsAsync(
      async (a, b, c, d, e, f, g) => a + b + c + d + e + f + g,
      [1, 2],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
    );
  });

  test("verify8", async () => {
    await verifyAllCombinationsAsync(
      async (a, b, c, d, e, f, g, h) => a + b + c + d + e + f + g + h,
      [1, 2],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
      [8, 7],
    );
  });

  test("verify9", async () => {
    await verifyAllCombinationsAsync(
      async (a, b, c, d, e, f, g, h, i) =>
        String(a) + b + c + d + e + f + g + h + i,
      [1, 2],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
      [2, 3],
      [8, 7],
      [9, 8],
    );
  });

  test("verify15", async () => {
    await verifyAllCombinationsAsync(
      async (a, b, c, d, e, f, g, h, i, j, k, l, m, n, o) =>
        String(a) + b + c + d + e + f + g + h + i + j + k + l + m + n + o,
      [1, 2],
      [2, 3],
      [3, 4],
      [5, 6],
      [7, 8],
      [9, 0],
      [1, 2],
      [3, 4],
      [5, 6],
      [7, 8],
      [9, 0],
      [1, 2],
      [3, 4],
      [5, 6],
      [7, 8],
    );
  });
});

test("async combinations in Cartesian order", async () => {
  let releaseFirstResult!: () => void;
  const firstResult = new Promise<void>((resolve) => {
    releaseFirstResult = resolve;
  });
  const calls: [number, string][] = [];
  const approvedFiles: string[] = [];
  const recordApproval = (file: string) => approvedFiles.push(file);
  process.on("approvalFileApproved", recordApproval);

  try {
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
    expect(approvedFiles).toEqual([]);
    releaseFirstResult();
    await verification;

    expect(calls).toHaveLength(4);
    expect(approvedFiles).toEqual([getJestNamer().getApprovedFile("txt")]);
  } finally {
    process.off("approvalFileApproved", recordApproval);
  }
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
  let calls = 0;
  await verifyAllCombinationsAsync<[number, string]>(() => ++calls, [1, 2], []);
  expect(calls).toBe(0);
});

test("async combinations with zero dimensions", async () => {
  const receivedInputs: unknown[][] = [];
  await verifyAllCombinationsAsync((...inputs: []) => {
    receivedInputs.push(inputs);
    return Promise.resolve("no inputs");
  });
  expect(receivedInputs).toEqual([[]]);
});

test("async combinations reject on verification failure", async () => {
  try {
    await expect(
      verifyAllCombinationsAsync(() => "actual result"),
    ).rejects.toThrow("Files do not match.");
  } finally {
    rmSync(getJestNamer().getReceivedFile("txt"), { force: true });
  }
});

test("async combinations reject on formatting failure", async () => {
  const error = new Error("could not format result");
  const value = {
    toString() {
      throw error;
    },
  };
  await expect(verifyAllCombinationsAsync(() => value)).rejects.toBe(error);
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
