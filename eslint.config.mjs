import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/app/(site)/**/*.tsx", "src/components/site/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...["Literal[value=/COLOUR/i]", "TemplateElement[value.raw=/COLOUR/i]"].map((selector) => ({
          selector: selector.replace(
            "COLOUR",
            "(#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})\\b|(rgb|hsl|oklch|oklab)a?\\()"
          ),
          message: "Use a colour token from (site)/site.css.",
        })),
      ],
      // Links to pages under the other root layout always load the full page.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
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
