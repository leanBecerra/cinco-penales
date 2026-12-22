# Cinco penales

Duelo de cinco preguntas, país contra país. En línea: https://cinco-penales.leanbecerrand.workers.dev/

Cada cambio en `main` se publica solo con Cloudflare Workers Builds.

- `index.html`, `juego.js`: el juego. Sin servidor funciona como demostración, con rival simulado.
- `compartido.js`: países, preguntas y sorteo, usados por el juego y el servidor.
- `src/index.ts`: entrada del servidor. Toma el país de la conexión (`request.cf.country`).
- `src/mundo.ts`: empareja, juega las partidas, guarda la tabla semanal y las partidas grabadas.

`npm run dev` lo abre en la computadora (con `?cc=BR` se prueba otro país, solo ahí), `npm test` corre las pruebas y `npm run deploy` lo sube a Cloudflare.

Banderas: flag-icons 7.2.3 (licencia MIT).

## Avisos de errores

El cartel de arriba manda los avisos a `/api/aviso`. Se leen en `/avisos.html#CLAVE`; en `src/index.ts` está solo el SHA-256 de la clave. Se guardan los últimos 500.
