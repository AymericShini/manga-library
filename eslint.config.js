import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "dist/",
      "coverage/",
      "reports/",
      "test-results/",
      "playwright-report/",
      ".e2e/",
      ".stryker-tmp/",
      "docs/",
    ],
  },
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: { allowDefaultProject: ["*.js", "*.cjs", "scripts/*.mjs"] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { ignoreRestSiblings: true }],
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML'], Property[key.name='dangerouslySetInnerHTML']",
          message: "Show names and links as text. Never insert HTML.",
        },
        {
          selector: "AssignmentExpression > MemberExpression[property.name=/^(innerHTML|outerHTML)$/]",
          message: "Show names and links as text. Never insert HTML.",
        },
      ],
    },
  },
  {
    files: ["src/list/domain/**/*.{ts,tsx,mts}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "MemberExpression[object.name='Date'][property.name='now']",
          message: "The domain gets the date passed in.",
        },
        {
          selector: "NewExpression[callee.name='Date'][arguments.length=0]",
          message: "The domain gets the date passed in.",
        },
        {
          selector: "MemberExpression[object.name='crypto'][property.name=/^(randomUUID|getRandomValues)$/]",
          message: "The domain gets ids passed in.",
        },
        {
          selector: "MemberExpression[object.name='performance'][property.name='now']",
          message: "The domain gets the time passed in.",
        },
        {
          selector: "MemberExpression[object.name='Math'][property.name='random']",
          message: "The domain gets ids passed in.",
        },
      ],
    },
  },
  { files: ["**/*.js", "**/*.cjs", "**/*.mjs"], ...tseslint.configs.disableTypeChecked },
);
