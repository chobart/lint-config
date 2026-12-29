// Repo aplikacji wybiera pomijane ścieżki w .lintignore (pliki cudze lub generowane, ale śledzone w gicie).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

const lintBin = path.resolve(import.meta.dirname, "../bin/chobart-lint.js");
const fixtureDir = path.join(import.meta.dirname, "fixture");

test(".lintignore wyłącza ścieżki z lintu", (t) => {
  // Kopia w katalogu pakietu: pliki .tsx potrzebują typów Reacta z node_modules pakietu.
  const repoDir = mkdtempSync(path.join(import.meta.dirname, "tmp-repo-"));
  t.after(() => rmSync(repoDir, { recursive: true }));
  cpSync(fixtureDir, repoDir, { recursive: true });
  const lint = (...args) => spawnSync(process.execPath, [lintBin, ...args], { cwd: repoDir, encoding: "utf8" });

  assert.equal(lint().status, 1, "bez .lintignore katalog bad/ oblewa");
  writeFileSync(path.join(repoDir, ".lintignore"), "bad/\n");
  const ignored = lint();
  assert.equal(ignored.status, 0, ignored.stdout + ignored.stderr);

  // Hooki lintują pliki z commita po nazwie: pominięty plik podany wprost jest ostrzeżeniem, czyli błędem.
  assert.equal(lint("bad/console-log.ts").status, 1);
  const hook = lint("--no-warn-ignored", "bad/console-log.ts");
  assert.equal(hook.status, 0, hook.stdout + hook.stderr);
});
