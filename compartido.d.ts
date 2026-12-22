export interface Pregunta {
	id: string;
	t: string;
	img?: string;
	ok: string;
	o: string[];
}
export const PAISES: { cc: string; nombre: string }[];
export const TEMAS: Record<string, string>;
export function preguntas(semilla: number, tema: string): Pregunta[];
export function rivalDelDia(cc: string): string;
export function dia(t?: number): number;
export function semana(t?: number): number;
