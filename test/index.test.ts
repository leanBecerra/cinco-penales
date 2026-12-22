import { exports } from "cloudflare:workers";
import { expect, it } from "vite-plus/test";
import { preguntas } from "../compartido.js";

type Msg = Record<string, any>;
const pedir = (ruta: string, country?: string, ws = false) =>
	exports.default.fetch(
		new Request(`https://juego.test${ruta}`, {
			cf: { country } as any,
			headers: ws ? { upgrade: "websocket" } : {},
		}),
	);

async function entrar(country: string, id: string, extra: Msg = {}) {
	const r = await pedir("/ws", country, true);
	const ws = r.webSocket!;
	ws.accept();
	const cola: Msg[] = [];
	const espera: ((m: Msg) => void)[] = [];
	ws.addEventListener("message", (e) => {
		const m = JSON.parse(e.data as string);
		const f = espera.shift();
		if (f) f(m);
		else cola.push(m);
	});
	const sig = () =>
		cola.length ? Promise.resolve(cola.shift()!) : new Promise<Msg>((f) => espera.push(f));
	const hasta = async (t: string) => {
		for (;;) {
			const m = await sig();
			if (m.t === t) return m;
		}
	};
	const enviar = (m: Msg) => ws.send(JSON.stringify(m));
	enviar({ t: "buscar", id, tema: "todo", ...extra });
	return { ws, hasta, enviar };
}
const puntos = async () =>
	Object.fromEntries(
		((await (await pedir("/api/tabla")).json()) as any).paises.map((x: Msg) => [x.cc, x.pts]),
	);

it("toma el país de la conexión y rechaza las que no tienen", async () => {
	expect(await (await pedir("/api/yo", "AR")).json()).toEqual({ cc: "ar" });
	expect(await (await pedir("/api/yo", "T1")).json()).toEqual({ cc: null });
	expect((await pedir("/ws", "XX", true)).status).toBe(403);
	expect((await pedir("/ws", "AR")).status).toBe(426);
});

it("juega un duelo en vivo, suma por país y lo deja grabado", { timeout: 90_000 }, async () => {
	const a = await entrar("AR", "jugador-ar");
	const mismo = await entrar("AR", "jugador-ar2", { cc: "br" }); // mandar un país no cambia nada
	const b = await entrar("BR", "jugador-br");
	expect(await a.hasta("rival")).toMatchObject({ cc: "br", tipo: "vivo" });
	expect(await b.hasta("rival")).toMatchObject({ cc: "ar", tipo: "vivo" });
	mismo.ws.close();
	const correctas = new Map<string, string>();
	for (let s = 0; s < 400; s++)
		for (const q of preguntas(s, "todo")) correctas.set(q.t + (q.img ?? ""), q.ok);
	for (let i = 0; i < 5; i++) {
		const { q } = await a.hasta("preg");
		await b.hasta("preg");
		expect(q.ok).toBeUndefined();
		const ok = q.o.indexOf(correctas.get(q.t + (q.img ?? "")));
		a.enviar({ t: "resp", i, o: ok });
		a.enviar({ t: "resp", i, o: (ok + 1) % 4 }); // la segunda respuesta se ignora
		b.enviar({ t: "resp", i, o: (ok + 1) % 4 });
		expect(await a.hasta("res")).toMatchObject({ yo: true, el: false });
	}
	expect(await a.hasta("fin")).toMatchObject({ gana: true, p: 8 });
	expect(await b.hasta("fin")).toMatchObject({ gana: false, p: 0 });
	expect(await puntos()).toMatchObject({ ar: 8, br: 0 });

	const c = await entrar("CL", "jugador-cl");
	expect((await c.hasta("rival")).tipo).toBe("grabada");
	c.ws.close();
});

it("si el rival se va, gana quien queda", { timeout: 30_000 }, async () => {
	const a = await entrar("UY", "jugador-uy", { tema: "ban" });
	const b = await entrar("PY", "jugador-py", { tema: "ban" });
	await a.hasta("preg");
	b.ws.close();
	expect(await a.hasta("fin")).toMatchObject({ gana: true, abandono: true, p: 3 });
	expect((await puntos()).py).toBeUndefined();
});

it(
	"sin nadie ni grabaciones juega la máquina, y aguanta mensajes rotos",
	{ timeout: 30_000 },
	async () => {
		const a = await entrar("PE", "jugador-pe", { tema: "cie" });
		a.ws.send("{roto");
		a.ws.send("null");
		expect((await a.hasta("rival")).tipo).toBe("maquina");
		a.ws.close();
	},
);

it("guarda avisos de errores y solo los muestra con la clave", async () => {
	const avisar = (texto: string) =>
		exports.default.fetch("https://juego.test/api/aviso", {
			method: "POST",
			headers: { "content-length": "100", "cf-connecting-ip": "1.2.3.4" },
			body: JSON.stringify({ texto, donde: "Penal 1" }),
		});
	expect((await avisar(" ")).status).toBe(400);
	for (let i = 0; i < 5; i++) expect((await avisar("No se ve la bandera")).status).toBe(204);
	expect((await avisar("Otro más")).status).toBe(429);
	expect((await pedir("/api/avisos")).status).toBe(403);
});
