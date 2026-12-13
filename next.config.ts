import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { withWorkflow } from "workflow/next";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  distDir: process.env.E2E_TEST_SERVER === "1" && process.env.E2E_PRODUCTION !== "1" ? ".next-e2e" : ".next",
  output: process.env.VERCEL ? undefined : "standalone",
  agentRules: false,
  serverExternalPackages: ["formidable", "sharp"],
};

// next-intl must be applied to the plain Next config first. withWorkflow then
// wraps the resolved config and composes its webpack loader with next-intl's
// webpack alias instead of being passed into the next-intl plugin as a config.
export default withWorkflow(withNextIntl(nextConfig));
