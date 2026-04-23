import express from 'express';
import cors from 'cors';
import { tasksRouter } from './api/v1/routes/tasks.routes';
import { llmRouter } from './api/v1/routes/llm.routes';
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { requestLogger } from './middleware/requestLogger';

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN ?? '*' }));
app.use(express.json());
app.use(requestLogger);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API v1
app.use('/api/v1/tasks', tasksRouter);
app.use('/api/v1/llm', llmRouter);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
