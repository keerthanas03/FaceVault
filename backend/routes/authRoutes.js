import express from 'express';
import {
    registerEmployee,
    loginEmployee,
    getMe,
    getAllEmployees
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerEmployee);
router.post('/login', loginEmployee);
router.get('/employees', protect, getAllEmployees);
router.get('/me', protect, getMe);

export default router;
