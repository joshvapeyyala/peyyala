import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Who may import what. The two portals never import each other's code; both
// may use src/shared. Inside a portal, screens reach the backend only through
// its actions.ts files, and the backend never imports screens.
const importRules = [
  { files: "src/customer/**", forbidden: "(^|/)admin(/|$)", message: "The customer portal can't import from the admin portal. Move what both need into src/shared." },
  { files: "src/customer/src/frontend/**", forbidden: "(^|/)backend/(?!(.*/)?actions$)", message: "frontend/ may only import actions.ts files from backend/." },
  { files: "src/customer/src/backend/**", forbidden: "(^|/)frontend/", message: "backend/ can't import from frontend/." },
  // Until the new admin is built, the old one still reads the site's content
  { files: "src/{admin,app}/**", forbidden: "(^|/)customer/(?!src/frontend/content/)", message: "The admin portal can't import from the customer portal. Move what both need into src/shared." },
  { files: "src/shared/**", forbidden: "(^|/)(admin|customer/(?!src/frontend/content/))", message: "src/shared can't import from a portal." },
];

// For one file, ESLint keeps only the last setting of a rule, so each block
// carries every import rule that covers its files
const importBoundaries = importRules.map(({ files }) => ({
  files: [files],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: importRules
          .filter((rule) => files.startsWith(rule.files.replace("**", "")))
          .map(({ forbidden, message }) => ({ regex: forbidden, message })),
      },
    ],
  },
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { settings: { next: { rootDir: ["src/customer/", "./"] } } },
  ...importBoundaries,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    "**/.next/**",
    "**/out/**",
    "**/build/**",
    "**/next-env.d.ts",
  ]),
]);

export default eslintConfig;
