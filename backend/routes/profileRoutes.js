import express from 'express';
import {
    getProfile,
    updateProfile,
    changePassword,
    updatePreferences
} from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All profile routes should be protected
router.use(protect);

router.get('/', getProfile);
router.put('/', updateProfile);
router.post('/change-password', changePassword);
router.put('/preferences', updatePreferences);

export default router;
