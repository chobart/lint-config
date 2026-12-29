// Wspólna konfiguracja ESLint (flat config) dla repo JS/TS.
// Repo aplikacji: `export { default } from "@chobart/lint-config";` w eslint.config.js w roocie.
// Bramka uruchamia ESLint z tym plikiem przez `-c`, więc zmiany w konfiguracji repo nie osłabiają reguł.
import comments from "@eslint-community/eslint-plugin-eslint-comments";
import { includeIgnoreFile } from "@eslint/compat";
import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig } from "eslint/config";
import globals from "globals";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import tseslint from "typescript-eslint";

// Repo jest katalogiem, z którego uruchamia się ESLint (skrypt `lint` w roocie albo bramka).
// `import.meta.dirname` wskazywałby na node_modules pakietu, dlatego cwd.
const rootDir = process.cwd();
const gitignorePath = path.join(rootDir, ".gitignore");
// Ścieżki pomijane wybiera repo aplikacji (pliki cudze lub generowane, ale śledzone w gicie). Składnia .gitignore.
const lintignorePath = path.join(rootDir, ".lintignore");

const TS_FILES = ["**/*.{ts,tsx,mts,cts}"];
const JS_FILES = ["**/*.{js,jsx,mjs,cjs}"];
const JSX_FILES = ["**/*.{jsx,tsx}"];
const TEST_DIRS = "{test,tests,testing,e2e,__tests__}";
const TS_TEST_FILES = ["**/*.{test,spec}.{ts,tsx,mts,cts}", `**/${TEST_DIRS}/**/*.{ts,tsx,mts,cts}`];
// Bez JSX: w takich plikach testów nie ma komponentów, a pomocniki nazwane use* nie są hookami Reacta.
const NON_JSX_TEST_FILES = ["**/*.{test,spec}.{ts,mts,cts,js,mjs,cjs}", `**/${TEST_DIRS}/**/*.{ts,mts,cts,js,mjs,cjs}`];
const SCRIPT_FILES = ["**/scripts/**", "**/bin/**"];
const CODE_FILE_PATTERN = "*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}";
// Jak głęboko pod katalogiem repo szukać pakietów Expo: `mobile/` to poziom 1, `apps/mobile/` to poziom 2.
const EXPO_SEARCH_DEPTH = 3;
const UNUSED_VARS = {
  argsIgnorePattern: "^_",
  varsIgnorePattern: "^_",
  caughtErrorsIgnorePattern: "^_",
  destructuredArrayIgnorePattern: "^_",
  ignoreRestSiblings: true,
};

// Reguł z tej listy nie da się wyłączyć nawet komentarzem z powodem.
const NEVER_DISABLE = [
  "@typescript-eslint/no-floating-promises",
  "@typescript-eslint/no-misused-promises",
  "@typescript-eslint/ban-ts-comment",
  "react-hooks/*",
  "@eslint-community/eslint-comments/*",
];

function dependsOnExpo(manifestPath) {
  try {
    return "expo" in (JSON.parse(readFileSync(manifestPath, "utf8")).dependencies ?? {});
  } catch {
    // Uszkodzony package.json to nie sprawa lintu: pakiet po prostu nie liczy się jako aplikacja Expo.
    return false;
  }
}

// Katalogi pakietów zależnych od `expo`, względem katalogu repo ("" to samo repo). Pakiet nie zna ścieżek żadnego
// repo, więc szuka ich sam. Dowiązań symbolicznych nie przechodzi (`isDirectory()` zwraca dla nich false).
function findExpoPackageDirs(relativeDir = "", depth = 0) {
  const absoluteDir = path.join(rootDir, relativeDir);
  const manifestPath = path.join(absoluteDir, "package.json");
  const found = existsSync(manifestPath) && dependsOnExpo(manifestPath) ? [relativeDir] : [];
  if (depth === EXPO_SEARCH_DEPTH) return found;
  for (const entry of readdirSync(absoluteDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith(".") || entry.name === "node_modules") continue;
    found.push(...findExpoPackageDirs(path.posix.join(relativeDir, entry.name), depth + 1));
  }
  return found;
}

const expoPackageDirs = findExpoPackageDirs();

// Decyzja 8: każda reguła to błąd albo jest wyłączona. Presety pluginów mają część reguł jako "warn".
function warnToError(configs) {
  return configs.map((config) => {
    if (!config.rules) return config;
    const rules = Object.fromEntries(
      Object.entries(config.rules).map(([name, setting]) => {
        if (setting === "warn" || setting === 1) return [name, "error"];
        if (Array.isArray(setting) && (setting[0] === "warn" || setting[0] === 1))
          return [name, ["error", ...setting.slice(1)]];
        return [name, setting];
      }),
    );
    return { ...config, rules };
  });
}

const baseConfigs = [
  {
    name: "chobart/ignores-defaults",
    ignores: [
      "**/node_modules/",
      "**/build/",
      "**/dist/",
      "**/coverage/",
      "**/.react-router/",
      "**/.vercel/",
      "**/.expo/",
    ],
  },
  ...(existsSync(gitignorePath) ? [includeIgnoreFile(gitignorePath, "chobart/gitignore")] : []),
  ...(existsSync(lintignorePath) ? [includeIgnoreFile(lintignorePath, "chobart/lintignore")] : []),
  {
    name: "chobart/linter-options",
    linterOptions: {
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  js.configs.recommended,
  // Decyzja 2: strictTypeChecked z projectService (TS z repo aplikacji).
  ...tseslint.configs.strictTypeChecked.map((config) => ({ ...config, files: config.files ?? TS_FILES })),
  {
    name: "chobart/typescript-parser",
    files: TS_FILES,
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: rootDir,
      },
    },
  },
  {
    name: "chobart/globals",
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  // Decyzja 6: React, hooks i dostępność w wariantach recommended.
  { ...react.configs.flat.recommended, files: JSX_FILES },
  { ...react.configs.flat["jsx-runtime"], files: JSX_FILES },
  { ...reactHooks.configs.flat.recommended, files: [...TS_FILES, ...JS_FILES] },
  { ...jsxA11y.flatConfigs.recommended, files: JSX_FILES },
  {
    name: "chobart/react-settings",
    settings: {
      react: { version: "detect" },
      formComponents: ["Form"],
      linkComponents: [
        { name: "Link", linkAttribute: "to" },
        { name: "NavLink", linkAttribute: "to" },
      ],
    },
  },
  // Decyzja 7: własne reguły Barta.
  {
    name: "chobart/rules",
    rules: {
      "no-console": ["error", { allow: ["error", "warn", "info"] }],
      "jsx-a11y/no-autofocus": "off",
    },
  },
  {
    name: "chobart/jsx-rules",
    files: JSX_FILES,
    rules: {
      // Własny prop `role` komponentu (częsty w React Native) to nie rola ARIA.
      "jsx-a11y/aria-role": ["error", { ignoreNonDOM: true }],
    },
  },
  {
    name: "chobart/javascript-rules",
    files: JS_FILES,
    rules: { "no-unused-vars": ["error", UNUSED_VARS] },
  },
  {
    name: "chobart/typescript-rules",
    files: TS_FILES,
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", UNUSED_VARS],
      // Liczba w szablonie tekstu i skrót strzałkowy `() => zrobCos()` to nie błędy: w pomiarze czterech repo
      // dawały ponad jedną trzecią zgłoszeń poza testami, bez żadnego realnego problemu.
      "@typescript-eslint/restrict-template-expressions": [
        "error",
        {
          allowAny: false,
          allowBoolean: false,
          allowNever: false,
          allowNullish: false,
          allowNumber: true,
          allowRegExp: false,
        },
      ],
      "@typescript-eslint/no-confusing-void-expression": ["error", { ignoreArrowShorthand: true }],
      // React Router: `throw redirect(...)`, `throw new Response(...)`, `throw data(...)` to udokumentowany idiom.
      "@typescript-eslint/only-throw-error": [
        "error",
        {
          allow: [
            { from: "lib", name: "Response" },
            { from: "package", package: "react-router", name: "DataWithResponseInit" },
          ],
        },
      ],
    },
  },
  // Testy: atrapy i dane testowe z natury używają `!`, `any` i funkcji async bez await. W pomiarze to 76% zgłoszeń
  // największego repo; wymuszanie ich tam nie łapie błędów, a zaciemnia testy.
  {
    name: "chobart/tests",
    files: TS_TEST_FILES,
    rules: {
      "@typescript-eslint/no-non-null-assertion": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      "@typescript-eslint/require-await": "off",
      "@typescript-eslint/unbound-method": "off",
    },
  },
  {
    name: "chobart/tests-without-jsx",
    files: NON_JSX_TEST_FILES,
    rules: { "react-hooks/rules-of-hooks": "off" },
  },
  // Skrypty i narzędzia wiersza poleceń piszą na standardowe wyjście celowo.
  {
    name: "chobart/scripts",
    files: SCRIPT_FILES,
    rules: { "no-console": "off" },
  },
  // Aplikacje Expo: wartość `EXPO_PUBLIC_*` trafia do paczki tylko tam, gdzie kod pisze `process.env.NAZWA`.
  // Inny zapis daje w aplikacji `undefined` bez błędu builda. Tylko w pakietach zależnych od `expo`: w kodzie
  // serwera i skryptach Node te same zapisy są poprawne (pomiar pięciu repo: 16 z 16 trafień poza kodem Expo).
  ...(expoPackageDirs.length > 0
    ? [
        {
          name: "chobart/expo-public-vars",
          files: expoPackageDirs.map((dir) => path.posix.join(dir, "**", CODE_FILE_PATTERN)),
          // Pliki uruchamiane w Node przy buildzie i w testach, nie w aplikacji.
          ignores: ["**/*.config.*", ...SCRIPT_FILES, ...TS_TEST_FILES, ...NON_JSX_TEST_FILES],
          rules: {
            "no-restricted-syntax": [
              "error",
              {
                selector:
                  ":matches(VariableDeclarator[id.type='ObjectPattern'] > MemberExpression.init, AssignmentExpression[left.type='ObjectPattern'] > MemberExpression.right)[object.name='process'][property.name='env']",
                message:
                  "Expo nie wstawi wartości po destrukturyzacji process.env. Napisz `process.env.NAZWA` dla każdej zmiennej.",
              },
              {
                selector:
                  "MemberExpression[computed=true][object.type='MemberExpression'][object.object.name='process'][object.property.name='env']",
                message: "Expo nie wstawi wartości przy dostępie process.env[...]. Napisz `process.env.NAZWA` wprost.",
              },
            ],
          },
        },
      ]
    : []),
  // Decyzja 9: wyjątek tylko jako `eslint-disable-next-line <reguła> -- powód`.
  {
    name: "chobart/disable-comments",
    plugins: { "@eslint-community/eslint-comments": comments },
    rules: {
      "@eslint-community/eslint-comments/no-use": ["error", { allow: ["eslint-disable-next-line"] }],
      "@eslint-community/eslint-comments/no-unlimited-disable": "error",
      "@eslint-community/eslint-comments/no-duplicate-disable": "error",
      "@eslint-community/eslint-comments/require-description": "error",
      "@eslint-community/eslint-comments/no-restricted-disable": ["error", ...NEVER_DISABLE],
    },
  },
  // Pliki JS (np. konfiguracje narzędzi) nie należą do tsconfig: bez reguł wymagających typów.
  { ...tseslint.configs.disableTypeChecked, files: JS_FILES },
  // Decyzja 5: Prettier działa osobno; wyłączyć reguły, które się z nim gryzą. Musi być ostatni.
  prettier,
];

export default defineConfig(warnToError(baseConfigs));
