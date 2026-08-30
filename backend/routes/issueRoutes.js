import express from 'express';
import { getIssues, createIssue, updateIssue } from '../controllers/issueController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
    .get(getIssues)
    .post(createIssue);

router.route('/:id')
    .put(updateIssue);

export default router;
