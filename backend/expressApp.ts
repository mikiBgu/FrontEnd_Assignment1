import express from 'express';
import cors from 'cors';
import notesRouter from './routes/notes';
import { requestLogger } from './middlewares/requestLogger';
import { validateNote } from './middlewares/noteValidator';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(requestLogger);

// API Routes
app.use('/api/notes', validateNote, notesRouter);

export default app;
