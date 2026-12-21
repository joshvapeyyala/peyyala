import { readdirSync } from "node:fs";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Who may import what. The two portals never import each other's code; both
// may use src/shared. Inside a portal, screens reach the backend only through
// its actions.ts files, and the backend never imports screens. In the admin, a
// feature never imports another feature.
const portals = [
  { name: "customer", other: "admin" },
  { name: "admin", other: "customer" },
];
const adminFeatures = ["frontend", "backend"].flatMap((side) => {
  const folder = `src/admin/src/${side}/features`;
  return readdirSync(new URL(folder, import.meta.url)).map((name) => ({ name, files: `${folder}/${name}/**` }));
});
const importRules = [
  ...portals.flatMap(({ name, other }) => [
    { files: `src/${name}/**`, forbidden: `(^|/)${other}(/|$)`, message: `The ${name} portal can't import from the ${other} portal. Move what both need into src/shared.` },
    { files: `src/${name}/src/frontend/**`, forbidden: "(^|/)backend/(?!(.*/)?actions$)", message: "frontend/ may only import actions.ts files from backend/." },
    { files: `src/${name}/src/backend/**`, forbidden: "(^|/)frontend/", message: "backend/ can't import from frontend/." },
  ]),
  ...adminFeatures.map(({ name, files }) => ({
    files,
    forbidden: `(^|/)(${[...new Set(adminFeatures.map((feature) => feature.name))].filter((other) => other !== name).join("|")})(/|$)`,
    message: "A feature can't import another feature. Move what both need into components/ or lib/.",
  })),
  { files: "src/shared/**", forbidden: "(^|/)(admin|customer)(/|$)", message: "src/shared can't import from a portal." },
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
  { settings: { next: { rootDir: ["src/customer/", "src/admin/"] } } },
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
