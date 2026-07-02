const express = require('express');
const router = express.Router();
const { getApplications, addApplication, updateApplicationStatus, deleteApplication } = require('../controllers/applicationsController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getApplications);
router.post('/', authenticateToken, addApplication);
router.put('/:id', authenticateToken, updateApplicationStatus);
router.delete('/:id', authenticateToken, deleteApplication);

module.exports = router;

