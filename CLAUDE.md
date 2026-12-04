# Disciplina — contexto para Claude

App personal de Francisco (estudiante de Derecho en Lima, Perú) para organizar su vida como
una **hoja de personaje de RPG**: cada ranura de equipo es un área de su vida. Es un **dashboard
con revisión semanal**, no una agenda diaria (la v3, basada en check-in cada mañana, la dejó de
usar: no volver a exigir uso diario). Es una PWA que se instala en su iPhone 14
(iOS 18) desde Safari → "Agregar a inicio". Francisco usa PC con Windows (no tiene Mac).
Idioma de la app y de las conversaciones: **español (Perú), tono informal y directo**.

## Arquitectura

- `index.html` — toda la app (HTML + CSS + JS en un solo archivo, sin framework ni build).
  El estado vive en `localStorage` bajo la llave `personaje_v1`. Los datos de la v3 siguen
  intactos en `disciplina_v1` (solo se heredan nombre, tema y clave).
- `sw.js` — service worker. **Sube el número de `CACHE` en cada cambio de `index.html`**
  (ej. `disciplina-v3e` → `disciplina-v3f`) para que el iPhone tome la versión nueva.
  Nunca cachea `/api/`.
- `manifest.webmanifest`, `icon-*.png` — instalación como app.
- `api/` — funciones serverless de Vercel (Node, CommonJS):
  - `status.js` — qué está configurado y si la clave coincide (sin revelar llaves).
  - `tasks.js` — lee/crea/completa tareas en Notion (bases "U" y "Pertel"). `?days=N` trae
    también las hechas en los últimos N días (la revisión cuenta las de Pertel de esa semana).
  - `wallet.js` — saldo de la "bolsa" desde la app Wallet (BudgetBakers, API REST, requiere
    Premium). Suma las cuentas en PEN que no están archivadas ni "excluidas de estadísticas"
    (eso se controla desde Wallet). La app guarda el último saldo en `state.bolsa`.
  - `checkins.js`, `calendar.js` — de la v3; la app actual no los usa.
  - `_lib/util.js` — auth, cliente de Notion (API `2022-06-28`), IDs de las bases.
- Deploy: push a `main` en GitHub → Vercel publica solo.

## Variables de entorno (Vercel)

`APP_KEY` (clave que la app manda en el header `x-app-key`, codificada con encodeURIComponent),
`NOTION_TOKEN`, `GCAL_ICS_URL`, `WALLET_TOKEN` (de web.budgetbakers.com/settings/rest-api). Opcionales:
`WALLET_CURRENCY` (por defecto PEN), `NOTION_DB_U`, `NOTION_DB_PERTEL`, `NOTION_DB_CHECKINS`.
Nunca pongas llaves en el código ni en commits.

## Reglas del sistema (acordadas con Francisco — no cambiar sin preguntarle)

- 10 ranuras (`SLOTS`); **activas en v4: Cabeza=Mente, Pecho=Cuerpo, Cinturón=Finanzas,
  Mano izq.=Trabajo (Pertel)**. Bloqueadas: Capa=Estilo, Botas=Disciplina, Anillos=Familia y
  Amigos, Abalorio=Misión, Mano der.=Universidad. Activar más solo cuando las 4 sean costumbre.
- **Revisión semanal** (semana lunes–domingo): por ranura, un número + autocalificación 1–5.
  Puntaje semanal 0–100 = 70% meta medible + 30% calificación. Solo se puede revisar la semana
  actual y la pasada (no se rellenan semanas viejas).
- Finanzas: meta = gastar ≤ presupuesto semanal; sin presupuesto, medio crédito por anotar.
- **Calidad** del objeto = puntos acumulados, nunca baja (Pobre 0, Común 100, Poco común 400,
  Raro 1000, Épico 2000, Legendario 3500). **Durabilidad** = promedio de las últimas 4 semanas
  (semanas sin revisión = 0): <50 dañado, <25 roto. Abandonar daña, no borra.
- Nivel del personaje: 1 por cada 150 pts sumando todas las ranuras.

## Estilo visual

Inspirado en menús de RPG japonés pero **sobrio y serio**: fondos oscuros, cortes diagonales
(`skewX`), tipografía Anton para títulos e Inter para texto. Tres temas: rojo, amarillo y azul.
Francisco es muy visual y le gustan las interfaces tipo juego (XP, rangos, logros).

## Cómo trabajar aquí

- Antes de subir cambios: revisa la sintaxis del JS (`node --check` sobre el script extraído
  y sobre `api/*.js`) y prueba en el navegador si puedes.
- Commits pequeños y descriptivos, en español.
- Explícale a Francisco lo que haces en palabras simples: está aprendiendo a usar Claude Code y Git.
- Prioriza por impacto. La app es una herramienta para su hábito, no un fin en sí misma:
  si una idea nueva lo tiene programando de noche en vez de durmiendo, díselo.

## Pendientes conocidos

- Respaldo de las revisiones solo es manual (copiar texto en Ajustes); no hay copia en Notion.
- La base "Tareas" de la U en Notion tiene los cursos del ciclo pasado en la propiedad "Curso".
