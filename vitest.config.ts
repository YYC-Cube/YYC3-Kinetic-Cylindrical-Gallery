import { defineConfig, type ConfigEnv, type UserConfig } from "vitest/config";
import baseConfig from "./vite.figma.config.ts";

export default defineConfig(async (env: ConfigEnv): Promise<UserConfig> => {
  const base = (typeof baseConfig === "function"
    ? await (baseConfig as unknown as (e: ConfigEnv) => UserConfig | Promise<UserConfig>)(env)
    : await baseConfig) as UserConfig;
  return {
    ...base,
    test: {
      ...(base.test || {}),
      environment: "node",
      include: ["tests/**/*.test.{ts,tsx}", "src/**/*.test.{ts,tsx}"],
      coverage: {
        provider: "v8",
        reporter: ["text", "json-summary"],
        include: ["src/app/components/ui/use-mobile.ts", "src/app/components/ui/utils.ts"],
        exclude: ["src/**/*.d.ts", "src/main.tsx", "**/*.test.*", "**/__tests__/**"],
        thresholds: {"statements": 100, "branches": 100, "functions": 100, "lines": 100},
      },
    },
  };
});
