import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// The two portals never import each other's code; both may use src/shared.
// See docs/plans/folder_structure/02-full-tree.md ("Who may use what").
const portalRules = [
  { name: "customer portal", files: ["src/customer/**", "src/app/(customer)/**"], forbidden: ["admin"] },
  { name: "admin portal", files: ["src/admin/**", "src/app/(admin)/**"], forbidden: ["customer"] },
  { name: "shared code", files: ["src/shared/**"], forbidden: ["customer", "admin"] },
];

const portalBoundaries = portalRules.map(({ name, files, forbidden }) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: forbidden.map((folder) => ({
          group: [`@/${folder}`, `@/${folder}/**`, `**/${folder}/**`],
          message: `The ${name} can't import from src/${folder}. Move what both need into src/shared.`,
        })),
      },
    ],
  },
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  ...portalBoundaries,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
