import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initDatabase, isDbConnected } from './db/database.js';
import apiRoutes from './routes/apiRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || true,
  })
);
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  const dbOk = await isDbConnected();
  if (!dbOk) {
    return res.status(503).json({
      status: 'error',
      database: 'unavailable',
      message: 'Database connection is unavailable.',
    });
  }
  res.json({
    status: 'ok',
    database: 'connected',
    service: 'Blood Donors Registry & Emergency Blood Request API',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', apiRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: err.message || 'Internal server error' });
});

async function start() {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`Backend API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Database initialization failed:', err.message);
    process.exit(1);
  }
}

start();
