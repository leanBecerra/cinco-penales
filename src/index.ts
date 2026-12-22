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

// SHA-256 de la clave que abre la página de avisos. La clave no se guarda acá.
const CLAVE_AVISOS = "ef456ead4735f76a6832342ec95567afd3fdb36359ac7fa47b2f00ae3de02085";

async function claveCorrecta(request: Request): Promise<boolean> {
	const clave = new TextEncoder().encode(request.headers.get("x-clave") ?? "");
	const hash = await crypto.subtle.digest("SHA-256", clave);
	return (
		[...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("") === CLAVE_AVISOS
	);
}

const mismoSitio = (request: Request, url: URL) => {
	const origen = request.headers.get("origin");
	return !origen || (URL.canParse(origen) && new URL(origen).host === url.host);
};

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
		if (url.pathname === "/api/aviso" && request.method === "POST") {
			if (!mismoSitio(request, url)) return new Response(null, { status: 403 });
			if (Number(request.headers.get("content-length") ?? Infinity) > 5000)
				return new Response(null, { status: 413 });
			const d: unknown = await request.json().catch(() => null);
			const campo = (k: string, n: number) => {
				const v: unknown = d && typeof d === "object" ? Reflect.get(d, k) : "";
				return typeof v === "string" ? v.trim().slice(0, n) : "";
			};
			const texto = campo("texto", 500);
			if (!texto) return new Response(null, { status: 400 });
			const equipo = (request.headers.get("user-agent") ?? "").slice(0, 200);
			const ip = request.headers.get("cf-connecting-ip") ?? "";
			const ok = await mundo.avisar(ip, {
				texto,
				donde: campo("donde", 200),
				cc: paisDe(request) ?? "",
				equipo,
			});
			return new Response(null, { status: ok ? 204 : 429 });
		}
		if (url.pathname === "/api/avisos") {
			if (!(await claveCorrecta(request))) return new Response(null, { status: 403 });
			return Response.json(await mundo.avisos(), { headers: { "cache-control": "no-store" } });
		}
		if (url.pathname === "/ws") {
			if (request.headers.get("upgrade") !== "websocket")
				return new Response(null, { status: 426 });
			if (!mismoSitio(request, url)) return new Response(null, { status: 403 });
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
