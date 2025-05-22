import dotenv from 'dotenv';
import mongoose, { Document, Schema, Model } from 'mongoose';
import express, { Request, Response, Router } from 'express';
import cors from 'cors';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

const url = process.env.MONGODB_URI;

if (!url) {
  console.log('MongoDB URI is not defined in environment variables');
  process.exit(1);
}

mongoose.set('strictQuery', false);

mongoose.connect(url, {
  dbName: 'noteApp'
})
  .then(() => {
    console.log('Connected to MongoDB');
  })
  .catch((error: Error) => {
    console.log('Error connecting to MongoDB:', error.message);
  });

interface INote extends Document {
  title: string;
  author: {
    name: string;
    email: string;
  } | null;
  content: string;
}

const noteSchema = new Schema<INote>({
  title: String,
  author: {
    name: String,
    email: String
  },
  content: String
});

const Note: Model<INote> = mongoose.model<INote>('Note', noteSchema);

const router = Router();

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

// Start the server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});