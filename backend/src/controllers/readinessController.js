const pool = require('../config/db');

const calculateReadiness = async (req, res) => {
  try {
    const userId = req.user.userId;

    const skillsResult = await pool.query('SELECT COUNT(*) FROM skills WHERE user_id = $1', [userId]);
    const projectsResult = await pool.query('SELECT COUNT(*) FROM projects WHERE user_id = $1', [userId]);
    const certsResult = await pool.query('SELECT COUNT(*) FROM certifications WHERE user_id = $1', [userId]);
    const resumeResult = await pool.query('SELECT ats_score FROM resumes WHERE user_id = $1 ORDER BY uploaded_at DESC LIMIT 1', [userId]);
    const userResult = await pool.query('SELECT github_url FROM users WHERE id = $1', [userId]);

    const skillCount = parseInt(skillsResult.rows[0].count);
    const projectCount = parseInt(projectsResult.rows[0].count);
    const certCount = parseInt(certsResult.rows[0].count);
    const resumeScore = resumeResult.rows[0]?.ats_score || 0;
    const hasGithub = !!userResult.rows[0]?.github_url;

    // Score calculation
    const dsaScore = Math.min(100, skillCount * 5);
    const projectScore = Math.min(100, projectCount * 20);
    const resumeScoreCalc = resumeScore;
    const certScore = Math.min(100, certCount * 25);
    const githubScore = hasGithub ? 60 : 0;

    const overallScore = Math.round((dsaScore + projectScore + resumeScoreCalc + certScore + githubScore) / 5);

    const savedScore = await pool.query(
      `INSERT INTO readiness_scores (user_id, overall_score, dsa_score, project_score, resume_score, certification_score, github_score)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT DO NOTHING
       RETURNING *`,
      [userId, overallScore, dsaScore, projectScore, resumeScoreCalc, certScore, githubScore]
    );

    res.json({
      overall_score: overallScore,
      breakdown: {
        dsa_score: dsaScore,
        project_score: projectScore,
        resume_score: resumeScoreCalc,
        certification_score: certScore,
        github_score: githubScore,
      },
      counts: {
        skills: skillCount,
        projects: projectCount,
        certifications: certCount
      }
    });
  } catch (err) {
    console.error('Readiness error:', err);
    res.status(500).json({ error: 'Server error calculating readiness.' });
  }
};

module.exports = { calculateReadiness };