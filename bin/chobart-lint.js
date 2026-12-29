#!/usr/bin/env node
// ESLint z konfiguracją pakietu i bez tolerancji ostrzeżeń. Uruchamiać z roota repo.
// Użycie: chobart-lint [ścieżki] [--fix] [--format=json] [--cache] [--prune-suppressions] [--no-warn-ignored]
// `--no-warn-ignored`: dla hooków, które podają pliki po nazwie (pominięty plik nie jest wtedy ostrzeżeniem).
// Zamrożone błędy (eslint-suppressions.json w roocie repo) ESLint stosuje sam; `--prune-suppressions` usuwa
// z pliku te już naprawione. Dopisywanie zamrożeń: tylko chobart-lint-baseline.
import { checkArgs, packageFile, runTool } from "./run-tool.js";

const args = process.argv.slice(2);
checkArgs(args, ["--fix", "--format", "--cache", "--prune-suppressions", "--no-warn-ignored"]);

runTool({
  packageName: "eslint",
  binPath: "bin/eslint.js",
  fixedArgs: ["--config", packageFile("eslint.config.js"), "--max-warnings", "0"],
  args: args.some((arg) => !arg.startsWith("-")) ? args : [...args, "."],
});
