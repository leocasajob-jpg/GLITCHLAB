/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";
import { existsSync, readdirSync } from "node:fs";
import path from "node:path";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// GLITCHLAB: WebGL (Three.js / shader components) in headless Chromium without a GPU.
// "angle" works in this cloud container; on a workstation with a GPU you may pass --gl=angle-egl or leave as is.
Config.setChromiumOpenGlRenderer("angle");
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");

// Cloud sessions cannot reach Remotion's Chromium download host. Use the pre-installed
// headless shell when present (override with REMOTION_BROWSER_EXECUTABLE).
const browserCandidates = [
  process.env.REMOTION_BROWSER_EXECUTABLE,
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell",
  "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell",
].filter((p): p is string => Boolean(p));
const browser = browserCandidates.find((p) => existsSync(p));
if (browser) {
  Config.setBrowserExecutable(browser);
}

// Self-hosted Google Fonts (see scripts/sync-fonts.mjs): resolve every
// "@remotion/google-fonts/<Font>" import to src/fonts/google/<Font>.ts.
const localFontsDir = path.join(process.cwd(), "src", "fonts", "google");
const fontAliases: Record<string, string> = existsSync(localFontsDir)
  ? Object.fromEntries(
      readdirSync(localFontsDir)
        .filter((f) => f.endsWith(".ts"))
        .map((f) => [
          `@remotion/google-fonts/${f.replace(/\.ts$/, "")}$`,
          path.join(localFontsDir, f),
        ]),
    )
  : {};
Config.overrideBundlerConfig((config) => ({
  ...config,
  resolve: {
    ...config.resolve,
    alias: { ...(config.resolve?.alias ?? {}), ...fontAliases },
  },
}));
