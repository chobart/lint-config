// Ścieżka migracji: stare błędy zamrożone w eslint-suppressions.json, nowe oblewają, licznik może tylko maleć.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";

import { SUPPRESSIONS_FILE, findIncreases } from "../bin/suppressions.js";

const binDir = path.resolve(import.meta.dirname, "../bin");
const fixtureDir = path.join(import.meta.dirname, "fixture");

test("findIncreases: wzrost sumy reguły jest zgłaszany, przeniesienie pliku nie", () => {
  const base = { "a.ts": { "no-console": { count: 2 } }, "b.ts": { "no-empty": { count: 1 } } };
  const moved = { "nowy/a.ts": { "no-console": { count: 2 } } };
  assert.deepEqual(findIncreases(base, moved), []);

  const grown = {
    "a.ts": { "no-console": { count: 2 } },
    "c.ts": { "no-console": { count: 1 }, "no-var": { count: 1 } },
  };
  assert.deepEqual(findIncreases(base, grown), [
    { rule: "no-console", before: 2, after: 3 },
    { rule: "no-var", before: 0, after: 1 },
  ]);
});

// Kopia fixture w katalogu pakietu (nie w tmpdir): pliki .tsx potrzebują typów Reacta z node_modules pakietu.
function createRepo(t) {
  const repoDir = mkdtempSync(path.join(import.meta.dirname, "tmp-repo-"));
  t.after(() => rmSync(repoDir, { recursive: true }));
  cpSync(fixtureDir, repoDir, { recursive: true });

  const run = (command, args) => spawnSync(command, args, { cwd: repoDir, encoding: "utf8" });
  const bin = (name, args = []) => run(process.execPath, [path.join(binDir, name), ...args]);
  const commit = (message) => {
    run("git", ["add", "-A"]);
    const result = run("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", "commit", "-qm", message]);
    assert.equal(result.status, 0, result.stderr);
  };
  run("git", ["init", "-q"]);
  commit("start");
  return { repoDir, bin, commit };
}

test("zamrożenie, bramka i licznik na kopii repo", (t) => {
  const { repoDir, bin, commit } = createRepo(t);
  const suppressionsPath = path.join(repoDir, SUPPRESSIONS_FILE);
  const read = () => JSON.parse(readFileSync(suppressionsPath, "utf8"));

  assert.equal(bin("chobart-lint.js").status, 1, "repo z błędami oblewa przed zamrożeniem");

  assert.equal(bin("chobart-lint-baseline.js").status, 0);
  assert.equal(read()["bad/console-log.ts"]["no-console"].count, 1);
  assert.equal(bin("chobart-lint.js").status, 0, "zamrożone błędy nie oblewają");
  assert.equal(bin("chobart-lint.js", ["good"]).status, 0, "sprawdzenie części plików nie zgłasza reszty zamrożeń");

  const firstFreeze = bin("chobart-lint-ratchet.js", ["HEAD"]);
  assert.equal(firstFreeze.status, 0, firstFreeze.stderr);
  assert.match(firstFreeze.stdout, /pierwsze zamrożenie/);
  commit("zamrożenie");

  appendFileSync(path.join(repoDir, "good/utils.ts"), '\nconsole.log("nowy błąd");\n');
  assert.equal(bin("chobart-lint.js").status, 1, "nowy błąd oblewa mimo zamrożeń");

  assert.equal(bin("chobart-lint-baseline.js").status, 0);
  const grown = bin("chobart-lint-ratchet.js", ["HEAD"]);
  assert.equal(grown.status, 1, "dopisanie zamrożenia oblewa licznik");
  assert.match(grown.stderr, /no-console: 1 -> 2/);

  spawnSync("git", ["checkout", "-q", "--", "good/utils.ts", SUPPRESSIONS_FILE], { cwd: repoDir });
  writeFileSync(path.join(repoDir, "bad/console-log.ts"), "export const fixed = 1;\n");
  assert.equal(bin("chobart-lint.js").status, 2, "naprawiony błąd wymusza przycięcie zamrożeń");
  assert.equal(bin("chobart-lint.js", ["--prune-suppressions"]).status, 0);
  assert.equal(read()["bad/console-log.ts"], undefined);
  assert.equal(bin("chobart-lint-ratchet.js", ["HEAD"]).status, 0);
});

test("chobart-lint-baseline i chobart-lint-ratchet odrzucają flagi", (t) => {
  const { repoDir, bin } = createRepo(t);
  assert.equal(bin("chobart-lint-baseline.js", ["good"]).status, 2);
  assert.equal(bin("chobart-lint-baseline.js", ["--rule=no-console:off"]).status, 2);
  assert.equal(existsSync(path.join(repoDir, SUPPRESSIONS_FILE)), false);
  assert.equal(bin("chobart-lint-ratchet.js", ["--force"]).status, 2);
  assert.equal(bin("chobart-lint-ratchet.js", ["nie-ma-takiej-galezi"]).status, 2);
});
