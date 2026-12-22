import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
	plugins: [cloudflare()],
	fmt: { useTabs: true, ignorePatterns: ["index.html", "compartido.js", "juego.js"] },
	lint: {
		ignorePatterns: ["compartido.js", "juego.js", ".cloudflare"],
		options: { typeAware: true, typeCheck: true },
	},
});
