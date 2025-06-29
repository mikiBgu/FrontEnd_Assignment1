import { Router } from 'express';
import { noteController } from '../controllers/noteController';
import { authenticateToken, optionalAuth } from '../middlewares/auth';

const router = Router();

// Public read routes (with optional auth for user-specific data)
router.get('/', optionalAuth, noteController.getAllNotes);
router.get('/:id', noteController.getNoteById);
router.get('/by-index/:i', noteController.getNoteByIndex);

// Protected write routes (require authentication)
router.post('/', authenticateToken, noteController.createNote);
router.put('/:id', authenticateToken, noteController.updateNote);
router.delete('/:id', authenticateToken, noteController.deleteNote);
router.put('/by-index/:i', authenticateToken, noteController.updateNoteByIndex);
router.delete('/by-index/:i', authenticateToken, noteController.deleteNoteByIndex);

export default router; 