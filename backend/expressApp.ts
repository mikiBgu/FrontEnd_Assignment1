import express, { Request, Response, Router } from 'express';
import cors from 'cors';
import Note from './models/note';

const app = express();
const router = Router();

// Middleware
app.use(cors());
app.use(express.json());

// API Routes
router.get('/notes', async (req: Request, res: Response): Promise<void> => {
  try {
    const notes = await Note.find({});
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching notes' });
  }
});

router.post('/notes', async (req: Request, res: Response): Promise<void> => {
  try {
    const note = new Note(req.body);
    const savedNote = await note.save();
    res.status(201).json(savedNote);
  } catch (error) {
    res.status(400).json({ error: 'Error creating note' });
  }
});

router.get('/notes/:id', async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      res.status(404).json({ error: 'Note not found' });
      return;
    }
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching note' });
  }
});

router.put('/notes/:id', async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!note) {
      res.status(404).json({ error: 'Note not found' });
      return;
    }
    res.json(note);
  } catch (error) {
    res.status(400).json({ error: 'Error updating note' });
  }
});

router.delete('/notes/:id', async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) {
      res.status(404).json({ error: 'Note not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Error deleting note' });
  }
});

app.use('/api', router);

export default app;
