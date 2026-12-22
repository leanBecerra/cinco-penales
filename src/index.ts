import { exports } from "cloudflare:workers";

export { Mundo } from "./mundo";

// País según la conexión. Cloudflare lo agrega a cada pedido y el jugador no puede cambiarlo.
function paisDe(request: Request): string | null {
	let cc = request.cf?.country as string | undefined;
	// Solo en desarrollo, para poder probar con varios países. No queda en la versión publicada.
	if (import.meta.env.DEV) cc = new URL(request.url).searchParams.get("cc") ?? cc;
	// XX es desconocido y T1 es la red Tor
	return cc && /^[A-Z]{2}$/i.test(cc) && cc.toUpperCase() !== "XX" ? cc.toLowerCase() : null;
}

export default {
	async fetch(request): Promise<Response> {
		const url = new URL(request.url);
		const mundo = exports.Mundo.getByName("mundo");
		if (url.pathname === "/api/yo") {
			return Response.json({ cc: paisDe(request) }, { headers: { "cache-control": "no-store" } });
		}
		if (url.pathname === "/api/tabla") {
			return Response.json(await mundo.tabla(), { headers: { "cache-control": "no-store" } });
		}
		if (url.pathname === "/ws") {
			if (request.headers.get("upgrade") !== "websocket")
				return new Response(null, { status: 426 });
			const origen = request.headers.get("origin");
			if (origen && new URL(origen).host !== url.host) return new Response(null, { status: 403 });
			const cc = paisDe(request);
			if (!cc) return new Response("No se pudo reconocer el país", { status: 403 });
			const headers = new Headers({
				upgrade: "websocket",
				"x-pais": cc,
				"x-ip": request.headers.get("cf-connecting-ip") ?? "",
			});
			return mundo.fetch("https://mundo/ws", { headers });
		}
		return new Response("No existe", { status: 404 });
	},
} satisfies ExportedHandler;
