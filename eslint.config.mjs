import { defineConfig } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    ignores: [
      ".next/**",
      "node_modules/**",
      "out/**",
      "next-env.d.ts",
      "public/sw.js",
      "scripts/**",
      "playwright-report/**",
      "test-results/**",
    ],
  },
  {
    rules: {
      "@next/next/no-img-element": "off",
      // The React Compiler lint rules shipped with eslint-config-next 16 flag
      // deliberate, browser-only patterns used throughout this app:
      //  - reading localStorage / matchMedia / WebGL support in an effect and
      //    storing the result in state (hydration-safe by design),
      //  - refs that mirror scroll, animation and event-bookkeeping values.
      // They stay visible as warnings so new violations are still noticed,
      // without blocking lint/build on these reviewed patterns.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
    },
  },
]);
