import express from 'express';
import cors from 'cors';
import notesRouter from './routes/notes';
import userRouter from './routes/userRoutes';
import healthRouter from './routes/health';
import { requestLogger } from './middlewares/requestLogger';
import { validateNote } from './middlewares/noteValidator';
import { errorHandler } from './middlewares/errorHandler';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// API Routes
app.use('/api/users', userRouter);
app.use('/api/notes', notesRouter);
app.use('/health', healthRouter);

// Error handling middleware (must be after routes)
app.use(errorHandler);

export default app;
