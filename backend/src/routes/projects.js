const express = require('express');
const router = express.Router();
const { getProjects, addProject, deleteProject } = require('../controllers/projectsController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getProjects);
router.post('/', authenticateToken, addProject);
router.delete('/:id', authenticateToken, deleteProject);

module.exports = router;