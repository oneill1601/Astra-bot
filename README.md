# Astra V1

Bot social para un único servidor de Discord: perfiles visuales, reputación, actividad y rankings.

## Requisitos
- Node.js 20 o superior
- Aplicación de bot en Discord Developer Portal

## Instalación
1. Cloná este repositorio.
2. Ejecutá `npm install`.
3. Copiá `.env.example` a `.env` y completá `DISCORD_TOKEN`, `CLIENT_ID` y `GUILD_ID`.
4. Ejecutá `npm run commands:deploy`.
5. Ejecutá `npm start`.

## Comandos
- `/perfil [usuario]`: tarjeta gráfica Canvas.
- `/rep dar usuario motivo`: reconocimiento social. Límite de 3 por persona en 24 horas; no se puede repetir destinatario en ese período.
- `/ranking`: top 10 del servidor.

## Cómo se gana reputación
- Reconocimientos de otros miembros: +1, con límites para reducir abuso.
- Actividad: +1 por mensaje válido cada 20 minutos, máximo 5 por día. Se ignoran bots, comandos y mensajes muy cortos.

## Datos
SQLite local en `data/astra.sqlite`. Respaldá esa carpeta si el hosting tiene almacenamiento persistente.