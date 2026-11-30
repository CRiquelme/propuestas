import { apiLocal } from "../api-rules.mjs";
import { vendorShadcn } from "./base.mjs";

const config = [
  {
    files: ["src/**/*.{ts,tsx,mts}"],
    ignores: vendorShadcn,
    plugins: { apiLocal },
    rules: { "apiLocal/no-raw-fetch": "error" },
  },
];

export default config;
