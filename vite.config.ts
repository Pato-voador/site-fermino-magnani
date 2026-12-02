import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import vinext from "vinext";
import { nitro } from "nitro/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { sites } from "./build/sites-vite-plugin";

const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";

export default defineConfig(({ command }) => ({
  server: isCodexSeatbeltSandbox
    ? { watch: { useFsEvents: false, usePolling: true } }
    : undefined,
  plugins: [
    tailwindcss(),
    vinext(),
    sites(),
    nitro({
      preset: command === "build" ? "cloudflare_module" : "node-server",
      output: { dir: "dist", serverDir: "dist/server", publicDir: "dist/client" },
      hooks: {
        compiled(nitro) {
          writeFileSync(resolve(nitro.options.output.serverDir, "index.js"), 'export { default } from "./index.mjs";\n');
        },
      },
    }),
  ],
}));
