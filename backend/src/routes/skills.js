const express = require('express');
const router = express.Router();
const { getSkills, addSkill, deleteSkill } = require('../controllers/skillsController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getSkills);
router.post('/', authenticateToken, addSkill);
router.delete('/:id', authenticateToken, deleteSkill);

module.exports = router;