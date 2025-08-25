import eslintPluginReact from "eslint-plugin-react";
import eslintPluginReactHooks from "eslint-plugin-react-hooks";
import eslintPluginJsxA11y from "eslint-plugin-jsx-a11y";

export default [
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: eslintParserTs,
      parserOptions: {
        project: ["./tsconfig.json"],
        sourceType: "module",
      },
    },
    plugins: {
      "@typescript-eslint": eslintPluginTs,
      react: eslintPluginReact,
      "react-hooks": eslintPluginReactHooks,
      "jsx-a11y": eslintPluginJsxA11y,
    },
    rules: {
      "react/react-in-jsx-scope": "off", // not needed with React 17+
      "react/prop-types": "off",
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: ["variable", "function", "parameter", "property"],
          format: ["camelCase"],
          leadingUnderscore: "allow",
          modifiers: ["requiresQuotes"],
          filter: {
            regex: "^sonar.*$",
            match: false,
          },
        },
        {
          selector: ["class", "interface", "typeAlias"],
          format: ["PascalCase"],
        },
        { selector: "enum", format: ["PascalCase"] },
        { selector: "enumMember", format: ["UPPER_CASE"] },
      ],
    },
    settings: {
      react: {
        version: "detect",
      },
    },
  },
];
