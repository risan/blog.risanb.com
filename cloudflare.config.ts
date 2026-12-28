import { defineConfig } from "cf/config";

// Static files only, without a Worker script. Workers Builds deploys main with `npm run cf:deploy`.
// Do not add an `entrypoint` or `runWorkerFirst`: Cloudflare skips dist/_redirects for a request that a Worker script
// handles, so every redirect of an old address would stop.
export default defineConfig({
  worker: {
    name: "blog-risanb-com",
    compatibilityDate: "2026-09-21",
    domains: ["blog.risanb.com"],
    workersDev: true,
    assets: {
      htmlHandling: "auto-trailing-slash",
      notFoundHandling: "404-page",
    },
  },
});
