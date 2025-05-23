import { Router, Request, Response } from 'express';
import Note from '../models/note';

const router = Router();

// API Routes
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query._page as string) || 1;
    const limit = parseInt(req.query._limit as string) || 10;
    const perPage = parseInt(req.query._perPage as string) || 10;
    const skip = (page - 1) * limit;

    // Get total count first
    const total = await Note.countDocuments({});
    
    // Then get paginated notes
    const notes = await Note.find({})
      .skip(skip)
      .limit(limit)
      .sort({ _id: -1 }); // Sort by newest first

    // Set headers for pagination
    res.setHeader('x-total-count', total.toString());
    res.setHeader('Access-Control-Expose-Headers', 'x-total-count');
    
    res.json(notes);
  } catch (error) {
    console.error('Error in GET /notes:', error);
    res.status(500).json({ error: 'Error fetching notes' });
  }
});

router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const note = new Note(req.body);
    const savedNote = await note.save();
    res.status(201).json(savedNote);
  } catch (error) {
    res.status(400).json({ error: 'Error creating note' });
  }
});

router.get('/:id', async (req: Request<{ id: string }>, res: Response): Promise<void> => {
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

router.put('/:id', async (req: Request<{ id: string }>, res: Response): Promise<void> => {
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

router.delete('/:id', async (req: Request<{ id: string }>, res: Response): Promise<void> => {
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

export default router; 