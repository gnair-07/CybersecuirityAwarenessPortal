import cors from 'cors';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import { createRequire } from 'module';
import { initializeDatabase } from './db/database';
import authRoutes from './routes/auth.routes';
import modulesRoutes from './routes/modules.routes';
import simulatorRoutes from './routes/simulator.routes';
import progressRoutes from './routes/progress.routes';

type BootstrapFn = () => void;

const nodeRequire = createRequire(__filename);
// Gokul's quiz backend (merged JS module from feat/quiz-backend-api)
const { bootstrapStorage: bootstrapQuizStorage } = nodeRequire('./storage/bootstrap') as {
  bootstrapStorage: BootstrapFn;
};
const quizRoutesJs = nodeRequire('./routes/quizRoutes') as express.Router;

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json());

app.get('/api/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    service: 'cybersecurity-awareness-portal-api',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/modules', modulesRoutes);
app.use('/api/quizzes', quizRoutesJs);
app.use('/api/simulator', simulatorRoutes);
app.use('/api/progress', progressRoutes);

app.use('/api/*', (_req: Request, res: Response) => {
  res.status(404).json({ message: 'API route not found.' });
});

// Centralized error handler.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error.' });
});

initializeDatabase();
bootstrapQuizStorage();

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
  console.log(`CORS origin: ${CORS_ORIGIN}`);
});

export default app;
