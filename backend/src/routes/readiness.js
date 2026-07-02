const express = require('express');
const router = express.Router();
const { calculateReadiness } = require('../controllers/readinessController');
const { authenticateToken } = require('../middleware/auth');

router.get('/calculate', authenticateToken, calculateReadiness);

module.exports = router;