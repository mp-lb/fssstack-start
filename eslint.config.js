import { createBaseEslintConfig } from "@mp-lb/fssstack-config/eslint";

export default createBaseEslintConfig({
  project: [
    "./packages/**/tsconfig.json",
  ],
  tsconfigRootDir: import.meta.dirname,
});
