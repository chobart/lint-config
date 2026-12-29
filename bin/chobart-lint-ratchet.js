#!/usr/bin/env node
// Pilnuje, żeby liczba zamrożonych błędów nie rosła względem gałęzi bazowej. Uruchamiać z roota repo.
// Użycie: chobart-lint-ratchet [ref]; domyślnie origin/main
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

import { SUPPRESSIONS_FILE, findIncreases } from "./suppressions.js";

const args = process.argv.slice(2);
if (args.length > 1 || args.some((arg) => arg.startsWith("-"))) {
  console.error("Użycie: chobart-lint-ratchet [ref]");
  process.exit(2);
}
const ref = args[0] ?? "origin/main";

function git(gitArgs) {
  return spawnSync("git", gitArgs, { encoding: "utf8" });
}

if (git(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]).status !== 0) {
  console.error(`Nie ma ${ref} w tym klonie. Pobierz gałąź bazową (git fetch) albo podaj inny ref.`);
  process.exit(2);
}

if (!existsSync(SUPPRESSIONS_FILE)) {
  console.info("Brak zamrożonych błędów.");
  process.exit(0);
}
const current = JSON.parse(readFileSync(SUPPRESSIONS_FILE, "utf8"));

// `./` przed nazwą: ścieżka względem katalogu roboczego, nie roota gita (monorepo z lintem w podkatalogu).
const baseFile = git(["show", `${ref}:./${SUPPRESSIONS_FILE}`]);
if (baseFile.status !== 0) {
  console.info(`${SUPPRESSIONS_FILE} nie istnieje w ${ref}: pierwsze zamrożenie, wymaga akceptacji właściciela.`);
  process.exit(0);
}

const increases = findIncreases(JSON.parse(baseFile.stdout), current);
if (increases.length === 0) {
  console.info(`Zamrożonych błędów nie przybyło względem ${ref}.`);
  process.exit(0);
}

console.error(`Przybyło zamrożonych błędów względem ${ref}. Nowy kod poprawia się, nie zamraża:`);
for (const { rule, before, after } of increases) {
  console.error(`  ${rule}: ${String(before)} -> ${String(after)}`);
}
process.exit(1);
