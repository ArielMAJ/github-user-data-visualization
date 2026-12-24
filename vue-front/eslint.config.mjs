import js from "@eslint/js";
import prettier from "eslint-config-prettier/flat";
import vue from "eslint-plugin-vue";
import globals from "globals";

export default [
  { ignores: ["dist/**", "tmp/**"] },
  js.configs.recommended,
  ...vue.configs["flat/recommended"],
  prettier,
  { languageOptions: { globals: globals.browser } },
];
