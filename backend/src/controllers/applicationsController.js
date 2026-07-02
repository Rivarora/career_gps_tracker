const pool = require('../config/db');

const getApplications = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM applications WHERE user_id = $1 ORDER BY applied_date DESC',
      [req.user.userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const addApplication = async (req, res) => {
  try {
    const { company_name, role, status, applied_date, notes } = req.body;
    if (!company_name) return res.status(400).json({ error: 'Company name is required.' });

    const result = await pool.query(
      'INSERT INTO applications (user_id, company_name, role, status, applied_date, notes) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [req.user.userId, company_name, role, status || 'applied', applied_date || new Date(), notes]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;
    const result = await pool.query(
      'UPDATE applications SET status=$1, notes=$2, updated_at=NOW() WHERE id=$3 AND user_id=$4 RETURNING *',
      [status, notes, req.params.id, req.user.userId]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const deleteApplication = async (req, res) => {
  try {
    await pool.query('DELETE FROM applications WHERE id=$1 AND user_id=$2', [req.params.id, req.user.userId]);
    res.json({ message: 'Application deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getApplications, addApplication, updateApplicationStatus, deleteApplication };