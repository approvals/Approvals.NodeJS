import path from "path";

import ts from "typescript";

import {
  setNamer,
  verifyAll,
} from "../../lib/Providers/Mocha/MochaApprovals.js";

describe("Async API", function () {
  beforeEach(function () {
    setNamer(this);
  });

  it("lists verify functions missing async counterparts", function () {
    const files = ts.sys.readDirectory("lib", [".ts"], ["**/*.d.ts"]);
    const program = ts.createProgram(files, {
      module: ts.ModuleKind.NodeNext,
      strictNullChecks: true,
      types: [],
    });
    const checker = program.getTypeChecker();

    function signatures(symbol: ts.Symbol) {
      return checker
        .getTypeOfSymbol(symbol)
        .getNonNullableType()
        .getCallSignatures();
    }

    function missingAsyncFunctions(file: string) {
      const source = program.getSourceFile(file)!;
      const moduleSymbol = checker.getSymbolAtLocation(source);
      if (!moduleSymbol) {
        return [];
      }
      const functions = checker
        .getExportsOfModule(moduleSymbol)
        .filter(
          (symbol) =>
            symbol.name.startsWith("verify") && signatures(symbol).length,
        );
      const names = new Set(functions.map((symbol) => symbol.name));
      return functions
        .filter(
          ({ name }) => !name.endsWith("Async") && !names.has(name + "Async"),
        )
        .filter((symbol) =>
          signatures(symbol).some((signature) =>
            signature.parameters.some(
              (parameter) => signatures(parameter).length > 0,
            ),
          ),
        )
        .map(
          (symbol) =>
            path.normalize(file).split(path.sep).join("/") + " " + symbol.name,
        );
    }

    verifyAll(
      "functions missing async counterparts",
      files.flatMap(missingAsyncFunctions).sort(),
    );
  });
});
