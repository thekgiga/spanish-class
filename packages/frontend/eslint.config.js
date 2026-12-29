import fs from "node:fs";
import { fileURLToPath } from "node:url";
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

// ── Elite Education reuse governance (plan §13.3) ───────────────────────────
// ELITE_MIGRATED_PAGES is read from ONE shared list:
//   scripts/uiux/elite-migrated-pages.json  (also read by check-elite-pages.mjs)
// Wave agents APPEND a page path (relative to packages/frontend, e.g.
// "src/pages/public/HomePage.tsx") to that JSON when the page is rebuilt from
// @/components/elite. Phase P8 replaces the list with the glob
// "src/pages/public/**".
const ELITE_MIGRATED_PAGES_FILE = fileURLToPath(
  new URL("../../scripts/uiux/elite-migrated-pages.json", import.meta.url),
);
const ELITE_MIGRATED_PAGES = JSON.parse(
  fs.readFileSync(ELITE_MIGRATED_PAGES_FILE, "utf8"),
).pages;

const RETIRED_AND_APP_ONLY = [
  {
    regex: "^(@/|(\\.\\./)+)components/marketing(/|$)",
    message:
      "Retired Vibrant España system. Use @/components/elite (root CLAUDE.md § Elite Education — Public Site Rules).",
  },
  {
    regex: "^(@/|(\\.\\./)+)components/ui(/|$)",
    message:
      "App-only primitives (different visual language). Use @/components/elite, or extend the elite library first.",
  },
];

const eliteImportRules = (extraPatterns = []) => ({
  "no-restricted-imports": [
    "error",
    { patterns: [...RETIRED_AND_APP_ONLY, ...extraPatterns] },
  ],
});

export default tseslint.config(
  { ignores: ["dist", "src/components/ui/premium.tsx"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      // Disable React Compiler rules (these are too strict for existing code)
      "react-hooks/preserve-manual-memoization": "off",
      "react-hooks/purity": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/rules-of-hooks": "warn",
      // Downgrade errors to warnings for existing code
      "no-unsafe-optional-chaining": "warn",
    },
  },
  // Elite library: must not depend on the retired marketing system or app UI.
  {
    files: ["src/components/elite/**/*.{ts,tsx}"],
    rules: eliteImportRules([
      {
        // relative escapes from inside src/components/elite/** (../../ui/x)
        regex: "^(\\.\\./){2,}(ui|marketing)(/|$)",
        message:
          "The elite library must not depend on app UI or the retired marketing system.",
      },
    ]),
  },
  // Migrated public pages: compose ONLY from the @/components/elite barrel.
  ...(ELITE_MIGRATED_PAGES.length
    ? [
        {
          files: ELITE_MIGRATED_PAGES,
          rules: eliteImportRules([
            {
              regex:
                "^(@/|(\\.\\./)+)components/layout/(Header|Footer|MobileNav)(\\.tsx?)?$",
              message:
                "Old site chrome. The elite SiteHeader/SiteFooter come from PublicLayout via @/components/elite.",
            },
            {
              regex: "^(@/|(\\.\\./)+)components/elite/.+",
              message:
                "Import from the barrel '@/components/elite' only (no deep imports).",
            },
          ]),
        },
      ]
    : []),
);
