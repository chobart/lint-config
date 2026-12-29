#!/usr/bin/env node
// Zamraża obecne błędy całego repo w eslint-suppressions.json. Uruchamiać z roota repo, raz, przy podpinaniu
// repo do pakietu. Osobna komenda, a nie flaga chobart-lint: bramka nie może sama dopisywać zamrożeń.
// Użycie: chobart-lint-baseline (bez argumentów: częściowe zamrożenie rozjechałoby liczniki)
// `--fix --fix-type directive`: martwych komentarzy eslint-disable ESLint nie umie zamrozić (to nie naruszenie
// reguły), więc są usuwane; innych poprawek w kodzie ta komenda nie robi.
import { packageFile, runTool } from "./run-tool.js";

if (process.argv.length > 2) {
  console.error("chobart-lint-baseline nie przyjmuje argumentów: zamraża całe repo.");
  process.exit(2);
}

runTool({
  packageName: "eslint",
  binPath: "bin/eslint.js",
  fixedArgs: [
    "--config",
    packageFile("eslint.config.js"),
    "--max-warnings",
    "0",
    "--fix",
    "--fix-type",
    "directive",
    "--suppress-all",
  ],
  args: ["."],
});
