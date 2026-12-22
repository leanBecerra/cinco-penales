import { defineConfig, exports } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "cinco-penales",
		compatibilityDate: "2026-12-17",
		entrypoint,
		assets: { runWorkerFirst: ["/api/*", "/ws"] },
		exports: { Mundo: exports.durableObject({ storage: "sqlite" }) },
	},
});
