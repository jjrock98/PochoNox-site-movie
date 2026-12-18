# CineApp

React + TS + Tailwind (client) · Node/Express (server) · Supabase (Auth + RLS) · TMDB.

```bash
# 1) Supabase: ejecutar supabase/schema.sql y activar Anonymous Sign-Ins
# 2) Variables
cp server/.env.example server/.env && cp client/.env.example client/.env
# 3) Server
cd server && npm install && npm run dev
# 4) Client
cd client && npm install && npm run dev
# Tests / build
npm test && npm run build     # en cada carpeta
```

Despliegue: server en Render (root `server`, health `/health`), client en Vercel (root `client`).
`CORS_ORIGIN` del server = dominio(s) del client. Si cambiás el player/ads/API, ajustá la CSP en `client/vercel.json`.
