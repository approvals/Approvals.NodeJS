import { rmSync } from "node:fs";

import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";

import { configure, reset } from "../../../lib/config.js";
import {
  verifyAllCombinations1Async,
  verifyAllCombinations2Async,
  verifyAllCombinations3Async,
  verifyAllCombinations4Async,
  verifyAllCombinations5Async,
  verifyAllCombinations6Async,
  verifyAllCombinations7Async,
  verifyAllCombinations8Async,
  verifyAllCombinations9Async,
  verifyAllCombinationsAsync,
} from "../../../lib/Providers/Jest/CombinationApprovals.js";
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

function checkNumberedCombinations(
  name: string,
  verifyRows: (callback: (...inputs: number[]) => unknown) => Promise<void>,
) {
  describe(name, () => {
    test("awaits each result and continues after errors", async () => {
      let release!: (value: string) => void;
      const first = new Promise<string>((resolve) => {
        release = resolve;
      });
      const calls: number[][] = [];
      const approvals: string[] = [];
      const record = (file: string) => approvals.push(file);
      process.on("approvalFileApproved", record);
      try {
        const verification = verifyRows((...inputs) => {
          calls.push(inputs);
          switch (inputs[0]) {
            case 1:
              return first;
            case 2:
              return Promise.reject(new Error("rejected"));
            case 3:
              throw new Error("thrown");
            default:
              return inputs.join(" + ");
          }
        });
        expect(calls).toHaveLength(1);
        expect(approvals).toEqual([]);
        release("resolved");
        await verification;
        expect(calls).toHaveLength(4);
        expect(approvals).toEqual([getJestNamer().getApprovedFile("txt")]);
      } finally {
        process.off("approvalFileApproved", record);
      }
    });

    test("rejects on verification failure", async () => {
      try {
        await expect(verifyRows(() => "actual")).rejects.toThrow(
          "Files do not match.",
        );
      } finally {
        rmSync(getJestNamer().getReceivedFile("txt"), { force: true });
      }
    });
  });
}

checkNumberedCombinations("verifyAllCombinations9Async", (callback) =>
  verifyAllCombinations9Async(
    callback,
    [1, 2, 3, 4],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
    [8],
    [9],
  ),
);

// begin-snippet: JestCombinations9Async
test("sum nine inputs", async () => {
  await verifyAllCombinations9Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
    [8],
    [9],
  );
});
// end-snippet

checkNumberedCombinations("verifyAllCombinations8Async", (callback) =>
  verifyAllCombinations8Async(
    callback,
    [1, 2, 3, 4],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
    [8],
  ),
);

// begin-snippet: JestCombinations8Async
test("sum eight inputs", async () => {
  await verifyAllCombinations8Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
    [8],
  );
});
// end-snippet

checkNumberedCombinations("verifyAllCombinations7Async", (callback) =>
  verifyAllCombinations7Async(
    callback,
    [1, 2, 3, 4],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
  ),
);

// begin-snippet: JestCombinations7Async
test("sum seven inputs", async () => {
  await verifyAllCombinations7Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
    [6],
    [7],
  );
});
// end-snippet

checkNumberedCombinations("verifyAllCombinations6Async", (callback) =>
  verifyAllCombinations6Async(callback, [1, 2, 3, 4], [2], [3], [4], [5], [6]),
);

// begin-snippet: JestCombinations6Async
test("sum six inputs", async () => {
  await verifyAllCombinations6Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
    [6],
  );
});
// end-snippet

checkNumberedCombinations("verifyAllCombinations5Async", (callback) =>
  verifyAllCombinations5Async(callback, [1, 2, 3, 4], [2], [3], [4], [5]),
);

// begin-snippet: JestCombinations5Async
test("sum five inputs", async () => {
  await verifyAllCombinations5Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
    [5],
  );
});
// end-snippet

checkNumberedCombinations("verifyAllCombinations4Async", (callback) =>
  verifyAllCombinations4Async(callback, [1, 2, 3, 4], [2], [3], [4]),
);

// begin-snippet: JestCombinations4Async
test("sum four inputs", async () => {
  await verifyAllCombinations4Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
    [4],
  );
});
// end-snippet

checkNumberedCombinations("verifyAllCombinations3Async", (callback) =>
  verifyAllCombinations3Async(callback, [1, 2, 3, 4], [2], [3]),
);

// begin-snippet: JestCombinations3Async
test("sum three inputs", async () => {
  await verifyAllCombinations3Async(
    async (...values) => values.reduce((sum, value) => sum + value, 0),
    [1, 2],
    [2],
    [3],
  );
});
// end-snippet

checkNumberedCombinations("verifyAllCombinations2Async", (callback) =>
  verifyAllCombinations2Async(callback, [1, 2, 3, 4], [2]),
);

// begin-snippet: JestCombinations2Async
test("sum two inputs", async () => {
  await verifyAllCombinations2Async(async (a, b) => a + b, [1, 2], [2]);
});
// end-snippet

checkNumberedCombinations("verifyAllCombinations1Async", (callback) =>
  verifyAllCombinations1Async(callback, [1, 2, 3, 4]),
);

// begin-snippet: JestCombinations1Async
test("square each input", async () => {
  await verifyAllCombinations1Async(async (a) => a * a, [1, 2]);
});
// end-snippet
