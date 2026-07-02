const pool = require('../config/db');

const getSkills = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM skills WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const addSkill = async (req, res) => {
  try {
    const { skill_name, proficiency_level, category } = req.body;
    if (!skill_name) return res.status(400).json({ error: 'Skill name is required.' });

    const result = await pool.query(
      'INSERT INTO skills (user_id, skill_name, proficiency_level, category) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.userId, skill_name, proficiency_level || 'beginner', category || 'general']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const deleteSkill = async (req, res) => {
  try {
    await pool.query('DELETE FROM skills WHERE id = $1 AND user_id = $2', [req.params.id, req.user.userId]);
    res.json({ message: 'Skill deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getSkills, addSkill, deleteSkill };