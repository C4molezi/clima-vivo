const browserGlobals = [
  "AbortController", "AbortSignal", "DOMException", "Intl", "ResizeObserver",
  "document", "getComputedStyle", "localStorage", "navigator", "window"
];

const nodeGlobals = [
  "AbortController", "AbortSignal", "Date", "Map", "Number", "Object", "Promise",
  "Response", "Set", "String", "URL", "URLSearchParams", "console", "process",
  "setTimeout", "clearTimeout", "fetch"
];

const globals = Object.fromEntries(
  [...new Set([...browserGlobals, ...nodeGlobals])].map((name) => [name, "readonly"])
);

export default [
  {
    ignores: ["node_modules/**", "coverage/**"]
  },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["error", {
        args: "none",
        caughtErrors: "none",
        varsIgnorePattern: "^_"
      }],
      "no-unreachable": "error",
      "eqeqeq": ["error", "always"]
    }
  }
];
