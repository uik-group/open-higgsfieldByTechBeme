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

const configuredNext = withNextIntl(nextConfig);

// Hostinger uses the single-process local worker profile. The Workflow
// compiler plugin is only required for Vercel's durable Workflow runtime.
// Keeping it out of non-Vercel builds avoids plugin composition interfering
// with next-intl's server request-config alias.
export default process.env.VERCEL ? withWorkflow(configuredNext) : configuredNext;
