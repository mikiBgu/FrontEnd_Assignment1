import { Router } from 'express';
import { noteController } from '../controllers/noteController';

const router = Router();

// API Routes
router.get('/', noteController.getAllNotes);
router.post('/', noteController.createNote);
router.get('/:id', noteController.getNoteById);
router.put('/:id', noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

export default router; 