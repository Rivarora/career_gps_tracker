const pool = require('../config/db');

const getProjects = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM projects WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const addProject = async (req, res) => {
  try {
    const { project_name, description, technologies, github_link, live_link } = req.body;
    if (!project_name) return res.status(400).json({ error: 'Project name required.' });

    const result = await pool.query(
      `INSERT INTO projects (user_id, project_name, description, technologies, github_link, live_link)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.userId, project_name, description, technologies || [], github_link, live_link]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const deleteProject = async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM projects WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.userId]
    );
    res.json({ message: 'Project deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getProjects, addProject, deleteProject };