import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // このアプリはIndexedDB(ブラウザの外部ストレージ)をSingle Source of Truthとして
    // マウント時に非同期読込→setStateする構成を各画面で多用する(サーバDBを持たないため
    // Suspense/RSCでの解決ができない)。react-hooks/set-state-in-effectはReact Compiler向けの
    // 実験的ルールで、この正当なユースケースを一律エラーにしてしまうため無効化する。
    rules: {
      "react-hooks/set-state-in-effect": "off",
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
