import express from 'express';
import {
    getNotifications,
    markAsRead,
    deleteNotifications
} from '../controllers/notificationController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getNotifications);
router.post('/read', markAsRead);
router.post('/delete', deleteNotifications);

export default router;
