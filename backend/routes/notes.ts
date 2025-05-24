import { Router } from 'express';
import { noteController } from '../controllers/noteController';

const router = Router();

// API Routes
router.get('/', noteController.getAllNotes);
router.post('/', noteController.createNote);
router.get('/:id', noteController.getNoteById);
router.put('/:id', noteController.updateNote);
router.delete('/:id', noteController.deleteNote);

// By-index Routes
router.get('/by-index/:i', noteController.getNoteByIndex);
router.put('/by-index/:i', noteController.updateNoteByIndex);
router.delete('/by-index/:i', noteController.deleteNoteByIndex);

export default router; 