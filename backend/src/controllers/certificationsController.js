const pool = require('../config/db');

const getCertifications = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM certifications WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const addCertification = async (req, res) => {
  try {
    const { cert_name, issuer, issue_date, expiry_date, credential_url } = req.body;
    if (!cert_name) return res.status(400).json({ error: 'Certification name required.' });

    const result = await pool.query(
      `INSERT INTO certifications (user_id, cert_name, issuer, issue_date, expiry_date, credential_url)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [req.user.userId, cert_name, issuer,
       issue_date || null, expiry_date || null, credential_url]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

const deleteCertification = async (req, res) => {
  try {
    await pool.query(
      'DELETE FROM certifications WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.userId]
    );
    res.json({ message: 'Deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Server error.' });
  }
};

module.exports = { getCertifications, addCertification, deleteCertification };