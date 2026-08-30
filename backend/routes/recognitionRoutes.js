import express from 'express';
import { detectFace, compareFaces, identifyFace } from '../controllers/recognitionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

// Face++ Detection Endpoint
router.post('/detect', detectFace);

// Face++ Comparison Endpoint
router.post('/compare', compareFaces);

// Search for matching customer
router.post('/identify', identifyFace);

export default router;
