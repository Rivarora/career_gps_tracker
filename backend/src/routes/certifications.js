const express = require('express');
const router = express.Router();
const { getCertifications, addCertification, deleteCertification } = require('../controllers/certificationsController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getCertifications);
router.post('/', authenticateToken, addCertification);
router.delete('/:id', authenticateToken, deleteCertification);

module.exports = router;