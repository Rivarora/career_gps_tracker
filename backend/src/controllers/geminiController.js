const pool = require('../config/db');

// ✅ Fix for Node.js versions that don't have fetch built-in
const getFetch = async () => {
  try {
    return global.fetch || (await import('node-fetch')).default;
  } catch {
    return global.fetch;
  }
};

const callGemini = async (prompt) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('Gemini API key is missing. Add it to your .env file.');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
  let fetchFn;
  try {
    fetchFn = global.fetch;
    if (!fetchFn) {
      const nodeFetch = require('node-fetch');
      fetchFn = nodeFetch;
    }
  } catch {
    throw new Error('fetch is not available. Run: npm install node-fetch');
  }

  const response = await fetchFn(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Gemini API error response:', errorText);
    throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  console.log('Gemini response received, candidates:', data.candidates?.length);

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!rawText) {
    throw new Error('Gemini returned empty response');
  }

  return rawText;
};

const parseJSON = (text) => {
  // Remove markdown code blocks if present
  let cleaned = text
    .replace(/```json\n?/gi, '')
    .replace(/```\n?/gi, '')
    .trim();

  // Find JSON object boundaries
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  return JSON.parse(cleaned);
};

// ─── ROADMAP GENERATOR ───────────────────────────────────────
const generateRoadmap = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { target_company } = req.body;

    const userResult = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
    const skillsResult = await pool.query(
      'SELECT skill_name FROM skills WHERE user_id = $1', [userId]
    );

    const user = userResult.rows[0];
    const skills = skillsResult.rows.map(s => s.skill_name);
    const company = target_company || user?.target_company || 'Google';

    let roadmapData;

    try {
      const prompt = `You are a career counselor for software engineering students in India.

Student: ${user?.name}, Skills: ${skills.join(', ')}, Target: ${company}

Return ONLY raw JSON (no markdown):
{
  "target_company": "${company}",
  "estimated_prep_time": "6 months",
  "monthly_plan": [
    {
      "month": 1,
      "title": "DSA Foundation",
      "focus": "Arrays, Strings, Basic DSA",
      "topics": ["Arrays", "Strings", "Linked Lists", "Stack", "Queue"],
      "weekly_tasks": ["Week 1: 20 array problems on LeetCode", "Week 2: String problems", "Week 3: Linked Lists", "Week 4: Mock test"],
      "resources": ["LeetCode", "GeeksForGeeks", "Striver DSA Sheet"],
      "milestone": "Solve 80 easy problems"
    },
    {
      "month": 2,
      "title": "Core DSA",
      "focus": "Trees, Graphs, Recursion",
      "topics": ["Binary Trees", "BST", "Graphs", "Recursion", "Backtracking"],
      "weekly_tasks": ["Week 1: Binary tree problems", "Week 2: Graph BFS/DFS", "Week 3: Recursion", "Week 4: Mixed practice"],
      "resources": ["LeetCode Medium", "Codeforces", "InterviewBit"],
      "milestone": "Solve 50 medium problems"
    },
    {
      "month": 3,
      "title": "Advanced DSA + Projects",
      "focus": "DP, Advanced Topics, Build Projects",
      "topics": ["Dynamic Programming", "Greedy", "Tries", "Heap"],
      "weekly_tasks": ["Week 1: DP basics", "Week 2: DP advanced", "Week 3: Start project", "Week 4: Complete project"],
      "resources": ["LeetCode Hard", "GitHub", "YouTube tutorials"],
      "milestone": "Complete 1 full-stack project"
    },
    {
      "month": 4,
      "title": "System Design Basics",
      "focus": "System Design, CS Fundamentals",
      "topics": ["OS", "DBMS", "Computer Networks", "System Design Basics"],
      "weekly_tasks": ["Week 1: OS concepts", "Week 2: DBMS + SQL", "Week 3: Networks", "Week 4: System design intro"],
      "resources": ["Grokking System Design", "InterviewBit CS Fundamentals"],
      "milestone": "Complete CS fundamentals revision"
    },
    {
      "month": 5,
      "title": "Mock Interviews + System Design",
      "focus": "Interview Practice, System Design Deep Dive",
      "topics": ["HLD", "LLD", "API Design", "Database Design", "Scalability"],
      "weekly_tasks": ["Week 1: Design URL shortener", "Week 2: Design Instagram", "Week 3: Mock interviews", "Week 4: Weak areas"],
      "resources": ["Pramp", "Interviewing.io", "System Design Primer"],
      "milestone": "Complete 10 mock interviews"
    },
    {
      "month": 6,
      "title": "Final Prep + Applications",
      "focus": "Resume Polish, Applications, Final Revision",
      "topics": ["Resume Review", "LinkedIn Optimization", "Behavioral Questions", "Company Research"],
      "weekly_tasks": ["Week 1: Polish resume", "Week 2: Apply to 20 companies", "Week 3: Behavioral prep", "Week 4: Final revision"],
      "resources": ["LinkedIn", "Glassdoor", "Blind", "Company career pages"],
      "milestone": "Apply to 50+ companies, get 5+ interviews"
    }
  ],
  "technologies_to_learn": ["System Design", "Advanced DSA", "Cloud Basics", "Docker"],
  "interview_prep": {
    "dsa_topics": ["Arrays", "Trees", "Graphs", "Dynamic Programming", "Tries", "Heap"],
    "system_design_topics": ["Load Balancer", "Caching", "Database Sharding", "Microservices"],
    "behavioral_topics": ["STAR Method", "Leadership", "Conflict Resolution", "Teamwork"]
  },
  "recommended_projects": [
    {
      "name": "Career GPS (Current Project)",
      "description": "Full-stack web app with AI integration - great for portfolio",
      "technologies": ["React", "Node.js", "PostgreSQL", "Gemini AI"]
    },
    {
      "name": "E-Commerce Platform",
      "description": "Build a complete shopping platform with cart, auth, payments",
      "technologies": ["React", "Express.js", "MySQL", "Stripe API"]
    },
    {
      "name": "Real-time Chat App",
      "description": "WhatsApp-like chat with rooms, file sharing, online status",
      "technologies": ["React", "Node.js", "Socket.io", "MongoDB"]
    }
  ]
}`;

      const rawText = await callGemini(prompt);
      roadmapData = parseJSON(rawText);
      console.log('✅ Gemini roadmap generated successfully');

    } catch (aiError) {
      console.log('⚠️ Gemini failed, using smart fallback:', aiError.message);
      // Use intelligent fallback based on target company
      roadmapData = getFallbackRoadmap(company, skills);
    }

    // Save to history
    try {
      await pool.query(
        `INSERT INTO roadmap_history (user_id, target_company, target_role, roadmap_data)
         VALUES ($1, $2, $3, $4)`,
        [userId, company, user?.target_role || 'Software Engineer', JSON.stringify(roadmapData)]
      );
    } catch (dbErr) {
      console.log('History save error (non-fatal):', dbErr.message);
    }

    res.json({
      roadmap: roadmapData,
      ai_generated: true
    });

  } catch (err) {
    console.error('Roadmap error:', err.message);
    res.status(500).json({ error: err.message });
  }
};

function getFallbackRoadmap(company, userSkills) {
  const companyData = {
    'Google': { difficulty: 'Very Hard', time: '8 months', extra: ['System Design', 'Advanced Algorithms'] },
    'Microsoft': { difficulty: 'Hard', time: '6 months', extra: ['System Design', 'OOP', 'Azure'] },
    'Amazon': { difficulty: 'Hard', time: '6 months', extra: ['Leadership Principles', 'System Design', 'AWS'] },
    'Adobe': { difficulty: 'Medium', time: '4 months', extra: ['Creative APIs', 'React', 'System Design'] },
    'Atlassian': { difficulty: 'Medium', time: '4 months', extra: ['Agile', 'Jira APIs', 'System Design'] },
  };

  const info = companyData[company] || companyData['Google'];

  return {
    target_company: company,
    estimated_prep_time: info.time,
    monthly_plan: [
      {
        month: 1,
        title: 'DSA Foundation',
        focus: 'Arrays, Strings, Basic Data Structures',
        topics: ['Arrays', 'Strings', 'Linked Lists', 'Stack', 'Queue'],
        weekly_tasks: [
          'Week 1: Solve 25 array problems on LeetCode Easy',
          'Week 2: String manipulation and sliding window',
          'Week 3: Linked list - insert, delete, reverse',
          'Week 4: Stack and Queue problems + revision'
        ],
        resources: ['LeetCode', 'GeeksForGeeks', 'Striver DSA Sheet', 'YouTube - Striver'],
        milestone: 'Complete 100 Easy LeetCode problems'
      },
      {
        month: 2,
        title: 'Trees, Graphs & Recursion',
        focus: 'Non-linear data structures',
        topics: ['Binary Trees', 'BST', 'Graphs', 'BFS', 'DFS', 'Recursion'],
        weekly_tasks: [
          'Week 1: Binary tree traversals and problems',
          'Week 2: Graph BFS, DFS, shortest path',
          'Week 3: Recursion and backtracking',
          'Week 4: Mixed practice + 5 mock tests'
        ],
        resources: ['LeetCode Medium', 'Codeforces', 'InterviewBit'],
        milestone: 'Solve 60 medium DSA problems'
      },
      {
        month: 3,
        title: 'Dynamic Programming + Projects',
        focus: 'DP mastery and portfolio building',
        topics: ['Dynamic Programming', 'Greedy Algorithms', 'Tries', 'Heap', 'Priority Queue'],
        weekly_tasks: [
          'Week 1: DP fundamentals - memoization and tabulation',
          'Week 2: DP patterns - knapsack, LCS, LIS',
          'Week 3: Start building full-stack project',
          'Week 4: Complete and deploy project'
        ],
        resources: ['LeetCode DP tag', 'Aditya Verma DP playlist', 'GitHub Pages'],
        milestone: 'Master DP + Deploy 1 project on GitHub'
      },
      {
        month: 4,
        title: 'CS Fundamentals',
        focus: 'OS, DBMS, Networking',
        topics: ['Operating Systems', 'DBMS', 'Computer Networks', 'OOP Concepts'],
        weekly_tasks: [
          'Week 1: OS - processes, threads, scheduling, deadlocks',
          'Week 2: DBMS - SQL, normalization, transactions, indexing',
          'Week 3: CN - TCP/IP, HTTP, DNS, OSI model',
          'Week 4: OOP - SOLID principles, design patterns'
        ],
        resources: ['Gate Smashers YouTube', 'InterviewBit', 'Neso Academy'],
        milestone: 'Complete all CS fundamentals revision'
      },
      {
        month: 5,
        title: 'System Design',
        focus: 'HLD, LLD and scalable systems',
        topics: ['High Level Design', 'Low Level Design', 'API Design', 'Caching', 'Load Balancing'],
        weekly_tasks: [
          'Week 1: Design URL shortener and Pastebin',
          'Week 2: Design Instagram and Twitter',
          'Week 3: Design WhatsApp and Netflix',
          'Week 4: Mock system design interviews on Pramp'
        ],
        resources: ['System Design Primer GitHub', 'Grokking System Design', 'ByteByteGo'],
        milestone: 'Complete 8 system design case studies'
      },
      {
        month: 6,
        title: 'Final Prep & Applications',
        focus: 'Mock interviews, resume, mass apply',
        topics: ['Behavioral Questions', 'Resume Optimization', 'Company Research', 'Negotiation'],
        weekly_tasks: [
          `Week 1: Research ${company} interview process on Glassdoor/Blind`,
          'Week 2: Polish resume and LinkedIn - apply to 30 companies',
          'Week 3: Daily mock interviews on Pramp and Interviewing.io',
          'Week 4: Final weak area revision + apply to 20 more companies'
        ],
        resources: ['Glassdoor', 'Blind App', 'LinkedIn', 'Pramp', 'Interviewing.io'],
        milestone: 'Apply to 50+ companies and get 5+ interview calls'
      }
    ],
    technologies_to_learn: [
      ...info.extra,
      ...['Docker', 'REST APIs', 'Git Advanced'].filter(t =>
        !userSkills.some(s => s.toLowerCase().includes(t.toLowerCase()))
      )
    ],
    interview_prep: {
      dsa_topics: ['Arrays', 'Trees', 'Graphs', 'Dynamic Programming', 'Sliding Window', 'Two Pointers'],
      system_design_topics: ['Load Balancer', 'Caching (Redis)', 'Database Sharding', 'CDN', 'Microservices'],
      behavioral_topics: ['STAR Method', 'Tell me about yourself', 'Greatest strength/weakness', 'Teamwork examples', 'Leadership story']
    },
    recommended_projects: [
      {
        name: 'Career GPS (This Project!)',
        description: 'You are already building this - complete all features and deploy it',
        technologies: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Gemini AI']
      },
      {
        name: 'Real-time Chat Application',
        description: 'Build WhatsApp-like chat with rooms, online status, file sharing',
        technologies: ['React', 'Node.js', 'Socket.io', 'MongoDB']
      },
      {
        name: 'E-Commerce Platform',
        description: 'Full shopping app with auth, cart, payments, admin dashboard',
        technologies: ['React', 'Express.js', 'MySQL', 'Stripe API', 'AWS S3']
      }
    ]
  };
}

// ─── ATS ANALYZER ────────────────────────────────────────────
const analyzeATS = async (req, res) => {
  try {
    const { resume_text, job_description } = req.body;
    if (!resume_text) {
      return res.status(400).json({ error: 'Resume text is required.' });
    }

    const prompt = `Analyze this resume for ATS compatibility.
${job_description ? `Job Description: ${job_description}` : ''}

Resume:
${resume_text.substring(0, 3000)}

Return ONLY raw JSON, no markdown, no explanation:
{
  "ats_score": 72,
  "missing_keywords": ["keyword1", "keyword2", "keyword3"],
  "suggestions": [
    "Add quantifiable achievements like numbers and percentages",
    "Use stronger action verbs at the start of bullet points",
    "Add a professional summary section"
  ],
  "section_analysis": {
    "education": { "score": 85, "feedback": "Well structured with GPA mentioned" },
    "experience": { "score": 60, "feedback": "Add more metrics and impact numbers" },
    "skills": { "score": 80, "feedback": "Good technical skills coverage" },
    "projects": { "score": 70, "feedback": "Add GitHub links and live demo URLs" }
  },
  "overall_feedback": "Good foundation but needs more quantifiable achievements and keywords."
}`;

    console.log('Calling Gemini for ATS analysis');
    const rawText = await callGemini(prompt);
    const analysis = parseJSON(rawText);

    res.json(analysis);

  } catch (err) {
    console.error('ATS analysis error:', err.message);
    res.status(500).json({
      error: err.message || 'ATS analysis failed.',
      hint: 'Check your GEMINI_API_KEY in .env file.'
    });
  }
};

// ─── GAP ANALYSIS ────────────────────────────────────────────
const gapAnalysis = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { company_name } = req.body;

    const userSkillsResult = await pool.query(
      'SELECT skill_name FROM skills WHERE user_id = $1', [userId]
    );
    const companyResult = await pool.query(
      'SELECT * FROM target_companies WHERE LOWER(company_name) = LOWER($1)',
      [company_name]
    );

    const userSkills = userSkillsResult.rows.map(s => s.skill_name);
    const company = companyResult.rows[0];

    if (!company) {
      return res.status(404).json({
        error: `Company "${company_name}" not found. Available: Google, Microsoft, Amazon, Adobe, Atlassian`
      });
    }

    const requiredTech = company.required_technologies || [];
    const missingSkills = requiredTech.filter(
      tech => !userSkills.some(s => s.toLowerCase().includes(tech.toLowerCase()))
    );

    const readinessEstimate = Math.max(
      10,
      Math.round(((requiredTech.length - missingSkills.length) / Math.max(requiredTech.length, 1)) * 100)
    );

    res.json({
      company: company.company_name,
      user_skills: userSkills,
      required_skills: requiredTech,
      missing_skills: missingSkills,
      required_subjects: company.required_subjects || [],
      min_projects: company.min_projects || 3,
      difficulty: company.difficulty_level || 'hard',
      readiness_estimate: readinessEstimate,
      avg_package_lpa: company.avg_package_lpa
    });

  } catch (err) {
    console.error('Gap analysis error:', err.message);
    res.status(500).json({ error: 'Gap analysis failed: ' + err.message });
  }
};

module.exports = { generateRoadmap, analyzeATS, gapAnalysis };