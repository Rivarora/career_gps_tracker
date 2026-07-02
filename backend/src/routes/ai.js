const express = require('express');
const router = express.Router();
const { generateRoadmap, analyzeATS, gapAnalysis } = require('../controllers/geminiController');
const { authenticateToken } = require('../middleware/auth');

router.post('/roadmap', authenticateToken, generateRoadmap);
router.post('/ats', authenticateToken, analyzeATS);
router.post('/gap-analysis', authenticateToken, gapAnalysis);

module.exports = router;