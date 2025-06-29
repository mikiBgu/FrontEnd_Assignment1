import express from 'express';
import { registerUser, loginUser, getCurrentUser } from '../controllers/userController';
import { validateRegistration, validateLogin } from '../middlewares/userValidator';
import { authenticateToken } from '../middlewares/auth';

const router = express.Router();

// Public routes
router.post('/register', validateRegistration, registerUser);
router.post('/login', validateLogin, loginUser);

// Protected routes
router.get('/me', authenticateToken, getCurrentUser);

export default router; 