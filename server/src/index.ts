import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';
import { router } from './routes/catalog.js';

const app = express();
app.set('trust proxy', 1); // detrás del proxy de Render (necesario para rate-limit)
app.use(helmet());
app.use(
  cors({
    origin: config.corsOrigin.split(',').map((o) => o.trim().replace(/\/$/, '')),
    methods: ['GET'],
  }),
);
app.use(rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: true, legacyHeaders: false }));

app.get('/health', (_q, r) => r.json({ ok: true }));
app.use('/api', router);

app.use((_q, res) => res.status(404).json({ error: 'No encontrado' }));

// Nunca expone stack traces ni mensajes internos al cliente
app.use((e: any, _q: Request, res: Response, _n: NextFunction) => {
  const status = Number.isInteger(e?.status) && e.status >= 400 && e.status < 600 ? e.status : 500;
  if (status >= 500) console.error('[error]', e?.message ?? 'unknown');
  const msg = status === 404 ? 'No encontrado' : status === 400 ? 'Solicitud inválida' : status === 502 ? 'Servicio no disponible' : 'Error del servidor';
  res.status(status).json({ error: msg });
});

app.listen(config.port, () => console.log(`API en :${config.port}`));
