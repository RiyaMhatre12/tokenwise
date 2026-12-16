import { fileURLToPath } from 'node:url';
import { config } from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { extractRequestSchema } from '@tokenwise/shared';
import { ExtractError, createBudget, extractWorkloads } from './extract';

config({ path: fileURLToPath(new URL('../../.env', import.meta.url)), quiet: true });

const app = express();
if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '32kb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

const budget = createBudget(Math.min(Number(process.env.AI_DAILY_BUDGET_USD ?? 5), 5));
const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many requests. Wait a few minutes or enter your workload manually.' },
});

app.post('/api/extract', limiter, async (req, res) => {
  const input = extractRequestSchema.safeParse(req.body);
  if (!input.success) {
    res.status(400).json({ error: 'Describe your usage in 10 to 4,000 characters.' });
    return;
  }
  try {
    const rows = await extractWorkloads(input.data.description, { apiKey: process.env.OPENAI_API_KEY, budget });
    res.json({ rows });
  } catch (error) {
    const known = error instanceof ExtractError;
    res.status(known ? error.status : 500).json({ error: known ? error.message : 'Something went wrong.' });
  }
});

const port = Number(process.env.PORT ?? 8787);
app.listen(port, (error) => {
  if (error) {
    console.error('Server failed to start:', error.message);
    process.exit(1);
  }
  console.log(`TokenWise API listening on :${port} (OpenAI key ${process.env.OPENAI_API_KEY ? 'loaded' : 'missing'})`);
});