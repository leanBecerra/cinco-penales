import { DurableObject } from "cloudflare:workers";
import {
	dia,
	PAISES,
	preguntas,
	rivalDelDia,
	semana,
	TEMAS,
	type Pregunta,
} from "../compartido.js";

// Un único objeto empareja a todos y juega las partidas en memoria. Así el plan gratis se
// consume por tiempo encendido y no por cantidad de partidas. Si algún día queda chico,
// se puede repartir por tema.

const PENALES = 5;
const MAXIMO = 10; // con muerte súbita
const TIEMPO = 10_000;
const MARGEN = 800; // demora de la conexión
const ESPERA_RIVAL = 8_000;
const PRESENTACION = 1_700;
const ANIMACION = 3_400;
const POR_IP = 20;
const GRABADAS = 400;
const AVISOS = 500;
const AVISOS_POR_IP = 5; // por hora

type Tipo = "vivo" | "grabada" | "maquina";

interface Jugador {
	ws: WebSocket;
	cc: string;
	ip: string;
	id: string;
	tema: string;
	clasico: string | null;
	vistas: Set<string>;
	reloj?: ReturnType<typeof setTimeout>;
	duelo?: Duelo;
}
interface Aviso {
	texto: string;
	donde: string;
	cc: string;
	equipo: string;
}
interface Lado {
	cc: string;
	jugador?: Jugador;
	guion?: { hits: boolean[]; ts: number[] };
	hits: boolean[];
	ts: number[];
	resp: { bien: boolean; t: number } | null;
}
interface Duelo {
	tipo: Tipo;
	semilla: number;
	tema: string;
	qs: Pregunta[];
	i: number;
	t0: number;
	abierta: boolean;
	lados: [Lado, Lado];
	relojes: ReturnType<typeof setTimeout>[];
	fin: boolean;
}

const goles = (l: Lado) => l.hits.filter(Boolean).length;
const total = (l: Lado) => l.ts.slice(0, PENALES).reduce((a, b) => a + b, 0);
const enviar = (j: Jugador | undefined, d: unknown) => {
	try {
		j?.ws.send(JSON.stringify(d));
	} catch {
		// Ya se había desconectado; el evento close hace la limpieza
	}
};

export class Mundo extends DurableObject {
	private cola: Jugador[] = [];
	private conexiones = new Map<string, number>();
	private avisosPorIp = new Map<string, number>();
	private horaAvisos = 0;

	constructor(ctx: DurableObjectState, env: Env) {
		super(ctx, env);
		ctx.storage.sql.exec(`
			CREATE TABLE IF NOT EXISTS puntos (semana INTEGER, cc TEXT, pts INTEGER, partidas INTEGER, PRIMARY KEY (semana, cc)) WITHOUT ROWID;
			CREATE TABLE IF NOT EXISTS grabadas (id INTEGER PRIMARY KEY AUTOINCREMENT, jugador TEXT, cc TEXT, tema TEXT, semilla INTEGER, hits TEXT, ts TEXT);
			CREATE TABLE IF NOT EXISTS avisos (id INTEGER PRIMARY KEY AUTOINCREMENT, fecha INTEGER, texto TEXT, donde TEXT, cc TEXT, equipo TEXT);
			CREATE TABLE IF NOT EXISTS clasicos (dia INTEGER, jugador TEXT, PRIMARY KEY (dia, jugador)) WITHOUT ROWID;
		`);
	}

	tabla() {
		const sql = this.ctx.storage.sql;
		const s = semana();
		return {
			paises: sql
				.exec<{ cc: string; pts: number }>(
					"SELECT cc, pts FROM puntos WHERE semana = ? ORDER BY pts DESC",
					s,
				)
				.toArray(),
			campeon:
				sql
					.exec<{ cc: string }>(
						"SELECT cc FROM puntos WHERE semana = ? ORDER BY pts DESC LIMIT 1",
						s - 1,
					)
					.toArray()[0]?.cc ?? null,
		};
	}

	avisar(ip: string, a: Aviso): boolean {
		const hora = Math.floor(Date.now() / 3_600_000);
		if (hora !== this.horaAvisos) {
			this.horaAvisos = hora;
			this.avisosPorIp.clear();
		}
		const n = this.avisosPorIp.get(ip) ?? 0;
		if (n >= AVISOS_POR_IP) return false;
		this.avisosPorIp.set(ip, n + 1);
		const sql = this.ctx.storage.sql;
		sql.exec(
			"INSERT INTO avisos (fecha, texto, donde, cc, equipo) VALUES (?, ?, ?, ?, ?)",
			Date.now(),
			a.texto,
			a.donde,
			a.cc,
			a.equipo,
		);
		sql.exec("DELETE FROM avisos WHERE id <= (SELECT MAX(id) FROM avisos) - ?", AVISOS);
		return true;
	}

	avisos() {
		return this.ctx.storage.sql
			.exec<{ fecha: number; texto: string; donde: string; cc: string; equipo: string }>(
				"SELECT fecha, texto, donde, cc, equipo FROM avisos ORDER BY id DESC",
			)
			.toArray();
	}

	fetch(request: Request): Response {
		const ip = request.headers.get("x-ip") ?? "";
		const abiertas = this.conexiones.get(ip) ?? 0;
		if (abiertas >= POR_IP) return new Response("Demasiadas conexiones", { status: 429 });
		this.conexiones.set(ip, abiertas + 1);

		const { 0: cliente, 1: ws } = new WebSocketPair();
		ws.accept();
		const j: Jugador = {
			ws,
			ip,
			cc: request.headers.get("x-pais")!,
			id: "",
			tema: "todo",
			clasico: null,
			vistas: new Set(),
		};
		// Quien se conecta y no pide partida no ocupa lugar
		j.reloj = setTimeout(() => ws.close(1000, "inactivo"), 10_000);
		ws.addEventListener("message", (e) => this.mensaje(j, e.data));
		let cerrado = false;
		const cerrar = () => {
			if (cerrado) return;
			cerrado = true;
			this.salir(j);
		};
		ws.addEventListener("close", cerrar);
		ws.addEventListener("error", cerrar);
		return new Response(null, { status: 101, webSocket: cliente });
	}

	private mensaje(j: Jugador, dato: unknown) {
		if (typeof dato !== "string" || dato.length > 8_000) return;
		let d: Record<string, unknown>;
		try {
			d = JSON.parse(dato);
		} catch {
			return;
		}
		if (!d || typeof d !== "object") return;
		if (d.t === "buscar" && !j.id) this.buscar(j, d);
		else if (d.t === "resp" && j.duelo) this.responder(j.duelo, j, d);
		else if (d.t === "frase" && j.duelo && [0, 1, 2, 3].includes(d.f as number)) {
			enviar(this.otro(j.duelo, j).jugador, { t: "frase", f: d.f });
		}
	}

	private buscar(j: Jugador, d: Record<string, unknown>) {
		if (typeof d.id !== "string" || !/^[\w-]{8,40}$/.test(d.id)) return;
		clearTimeout(j.reloj ?? null);
		j.id = d.id;
		j.tema = typeof d.tema === "string" && Object.hasOwn(TEMAS, d.tema) ? d.tema : "todo";
		if (Array.isArray(d.vistas))
			j.vistas = new Set(d.vistas.slice(-60).filter((v) => typeof v === "string"));
		if (d.clasico === true && !this.jugoClasico(j.id)) j.clasico = rivalDelDia(j.cc);

		const sirve = (a: Jugador, b: Jugador) => !a.clasico || a.clasico === b.cc;
		const k = this.cola.findIndex(
			(r) => r.tema === j.tema && r.cc !== j.cc && r.id !== j.id && sirve(j, r) && sirve(r, j),
		);
		if (k >= 0) {
			const [r] = this.cola.splice(k, 1);
			clearTimeout(r!.reloj ?? null);
			this.empezar("vivo", this.semilla(j.tema, [j, r!]), j.tema, [this.lado(r!), this.lado(j)]);
			return;
		}
		this.cola.push(j);
		enviar(j, { t: "esperando" });
		j.reloj = setTimeout(() => this.sinRival(j), ESPERA_RIVAL);
	}

	// Nadie disponible: partida grabada de una persona y, si no hay, la máquina
	private sinRival(j: Jugador) {
		this.cola = this.cola.filter((x) => x !== j);
		const repetidas = (s: number) =>
			preguntas(s, j.tema)
				.slice(0, PENALES)
				.filter((q) => j.vistas.has(q.id)).length;
		const g = this.ctx.storage.sql
			.exec<{ cc: string; semilla: number; hits: string; ts: string }>(
				`SELECT cc, semilla, hits, ts FROM grabadas
				WHERE id > (SELECT COALESCE(MAX(id), 0) FROM grabadas) - ${GRABADAS} AND tema = ? AND jugador <> ? AND ${j.clasico ? "cc = ?" : "cc <> ?"}
				ORDER BY random() LIMIT 6`,
				j.tema,
				j.id,
				j.clasico ?? j.cc,
			)
			.toArray()
			.map((x) => ({ ...x, rep: repetidas(x.semilla) }))
			.sort((a, b) => a.rep - b.rep)[0];
		if (g && g.rep <= 1) {
			const rival: Lado = {
				cc: g.cc,
				guion: { hits: JSON.parse(g.hits), ts: JSON.parse(g.ts) },
				hits: [],
				ts: [],
				resp: null,
			};
			this.empezar("grabada", g.semilla, j.tema, [this.lado(j), rival]);
			return;
		}
		const otros = PAISES.filter((p) => p.cc !== j.cc);
		const cc = j.clasico ?? otros[Math.floor(Math.random() * otros.length)]!.cc;
		const n = Array.from({ length: MAXIMO });
		const guion = {
			hits: n.map(() => Math.random() < 0.62),
			ts: n.map(() => 1.8 + Math.random() * 5.5),
		};
		this.empezar("maquina", this.semilla(j.tema, [j]), j.tema, [
			this.lado(j),
			{ cc, guion, hits: [], ts: [], resp: null },
		]);
	}

	// Entre varias semillas al azar, la que menos preguntas repite para estos jugadores
	private semilla(tema: string, js: Jugador[]): number {
		let mejor = 0;
		let menos = Infinity;
		for (let k = 0; k < 12 && menos > 0; k++) {
			const s = Math.floor(Math.random() * 36 ** 6);
			const n = preguntas(s, tema)
				.slice(0, PENALES)
				.reduce((a, q) => a + js.filter((j) => j.vistas.has(q.id)).length, 0);
			if (n < menos) [mejor, menos] = [s, n];
		}
		return mejor;
	}

	private lado = (j: Jugador): Lado => ({ cc: j.cc, jugador: j, hits: [], ts: [], resp: null });
	private otro = (d: Duelo, j: Jugador): Lado => d.lados[d.lados[0].jugador === j ? 1 : 0];

	private empezar(tipo: Tipo, semilla: number, tema: string, lados: [Lado, Lado]) {
		const d: Duelo = {
			tipo,
			semilla,
			tema,
			lados,
			qs: preguntas(semilla, tema),
			i: 0,
			t0: 0,
			abierta: false,
			relojes: [],
			fin: false,
		};
		lados.forEach((l, k) => {
			if (!l.jugador) return;
			l.jugador.duelo = d;
			enviar(l.jugador, { t: "rival", cc: lados[1 - k]!.cc, tipo, clasico: !!l.jugador.clasico });
		});
		d.relojes.push(setTimeout(() => this.preguntar(d), PRESENTACION));
	}

	private preguntar(d: Duelo) {
		const { t, img, o } = d.qs[d.i]!;
		d.relojes = [];
		d.t0 = Date.now();
		d.abierta = true;
		for (const l of d.lados) {
			l.resp = null;
			enviar(l.jugador, { t: "preg", i: d.i, q: { t, img, o } });
			const g = l.guion;
			if (g)
				d.relojes.push(
					setTimeout(
						() => this.anotar(d, l, g.hits[d.i] ?? false, g.ts[d.i] ?? 10),
						Math.min(TIEMPO, (g.ts[d.i] ?? 10) * 1000),
					),
				);
		}
		d.relojes.push(
			setTimeout(() => {
				for (const l of d.lados) if (!l.resp) this.anotar(d, l, false, TIEMPO / 1000);
			}, TIEMPO + MARGEN),
		);
	}

	private responder(d: Duelo, j: Jugador, m: Record<string, unknown>) {
		if (!d.abierta || m.i !== d.i) return;
		const q = d.qs[d.i]!;
		const bien = typeof m.o === "number" && q.o[m.o] === q.ok;
		this.anotar(
			d,
			d.lados.find((l) => l.jugador === j)!,
			bien,
			Math.min(TIEMPO, Date.now() - d.t0) / 1000,
		);
	}

	private anotar(d: Duelo, l: Lado, bien: boolean, t: number) {
		if (l.resp || !d.abierta) return;
		l.resp = { bien, t };
		const rival = d.lados[d.lados[0] === l ? 1 : 0];
		if (!rival.resp) {
			enviar(rival.jugador, { t: "pateo" });
			return;
		}
		d.abierta = false;
		d.relojes.forEach(clearTimeout);
		for (const x of d.lados) {
			x.hits.push(x.resp!.bien);
			x.ts.push(x.resp!.t);
		}
		d.lados.forEach((x, k) =>
			enviar(x.jugador, {
				t: "res",
				ok: d.qs[d.i]!.ok,
				yo: x.resp!.bien,
				el: d.lados[1 - k]!.resp!.bien,
			}),
		);
		d.i++;
		const empate = goles(d.lados[0]) === goles(d.lados[1]);
		// Una partida grabada no tiene muerte súbita: desempata el tiempo
		const sigue = d.i < PENALES || (empate && d.tipo !== "grabada" && d.i < MAXIMO);
		d.relojes = [setTimeout(() => (sigue ? this.preguntar(d) : this.terminar(d)), ANIMACION)];
	}

	private terminar(d: Duelo, abandono?: Jugador) {
		if (d.fin) return;
		d.fin = true;
		d.abierta = false;
		d.relojes.forEach(clearTimeout);
		const [a, b] = d.lados;
		const empate = goles(a) === goles(b);
		const gano = abandono
			? this.otro(d, abandono)
			: empate
				? total(a) <= total(b)
					? a
					: b
				: goles(a) > goles(b)
					? a
					: b;
		const sql = this.ctx.storage.sql;
		d.lados.forEach((l, k) => {
			const j = l.jugador;
			if (!j) return;
			j.duelo = undefined;
			if (j === abandono) return;
			const rival = d.lados[1 - k]!;
			const doble = !!j.clasico && !this.jugoClasico(j.id);
			if (doble) {
				sql.exec("DELETE FROM clasicos WHERE dia < ?", dia());
				sql.exec("INSERT INTO clasicos VALUES (?, ?)", dia(), j.id);
			}
			// Contra la máquina valen los goles, pero no el premio por ganar
			const p = (goles(l) + (gano === l && d.tipo !== "maquina" ? 3 : 0)) * (doble ? 2 : 1);
			sql.exec(
				"INSERT INTO puntos VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET pts = pts + excluded.pts, partidas = partidas + 1",
				semana(),
				l.cc,
				p,
			);
			if (l.hits.length >= PENALES) {
				const { id } = sql
					.exec<{ id: number }>(
						"INSERT INTO grabadas (jugador, cc, tema, semilla, hits, ts) VALUES (?, ?, ?, ?, ?, ?) RETURNING id",
						j.id,
						l.cc,
						d.tema,
						d.semilla,
						JSON.stringify(l.hits.slice(0, PENALES)),
						JSON.stringify(l.ts.slice(0, PENALES)),
					)
					.one();
				if (id % 50 === 0) sql.exec("DELETE FROM grabadas WHERE id <= ?", id - GRABADAS);
			}
			enviar(j, {
				t: "fin",
				gana: gano === l,
				p,
				doble,
				abandono: !!abandono,
				tiempos: empate && !abandono ? [total(l), total(rival)] : null,
				total: total(l),
				semilla: d.semilla,
			});
		});
		for (const l of d.lados)
			if (l.jugador) l.jugador.reloj = setTimeout(() => l.jugador!.ws.close(1000, "fin"), 20_000);
	}

	private salir(j: Jugador) {
		clearTimeout(j.reloj ?? null);
		this.cola = this.cola.filter((x) => x !== j);
		const n = (this.conexiones.get(j.ip) ?? 1) - 1;
		if (n > 0) this.conexiones.set(j.ip, n);
		else this.conexiones.delete(j.ip);
		if (j.duelo) this.terminar(j.duelo, j);
		try {
			j.ws.close();
		} catch {
			// Ya estaba cerrado
		}
	}

	private jugoClasico = (id: string) =>
		this.ctx.storage.sql
			.exec("SELECT 1 FROM clasicos WHERE dia = ? AND jugador = ?", dia(), id)
			.toArray().length > 0;
}
