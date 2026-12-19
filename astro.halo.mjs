import { defineConfig, fontProviders } from "astro/config";
import react from "@astrojs/react";

// Build the assistant independently so the original PowerAI demo content
// and its example sign-up, contact and pricing pages stay out of dist.
export default defineConfig({
  srcDir: "./src/halo",
  publicDir: "./src/halo/public",
  site: process.env.SITE_URL || undefined,
  integrations: [react()],
  fonts: [
    {
      name: "Inter",
      cssVariable: "--font-primary",
      provider: fontProviders.google(),
      weights: [400, 500, 600],
      display: "swap",
      fallbacks: ["sans-serif"],
    },
  ],
});
