import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { withWorkflow } from "workflow/next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  distDir: process.env.E2E_TEST_SERVER === "1" && process.env.E2E_PRODUCTION !== "1" ? ".next-e2e" : ".next",
  output: process.env.VERCEL ? undefined : "standalone",
  agentRules: false,
  serverExternalPackages: ["formidable", "sharp"],
  webpack(config) {
    config.resolve.alias = {
      ...(config.resolve.alias ?? {}),
      "next-intl/config": path.resolve(process.cwd(), "src/i18n/request.ts"),
    };
    return config;
  },
};

export default withWorkflow(withNextIntl(nextConfig));
