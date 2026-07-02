CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  college VARCHAR(255),
  branch VARCHAR(255),
  graduation_year INTEGER,
  cgpa DECIMAL(4,2),
  target_company VARCHAR(255),
  target_role VARCHAR(255),
  github_url VARCHAR(500),
  linkedin_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resumes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  file_name VARCHAR(255),
  file_path VARCHAR(500),
  extracted_text TEXT,
  ats_score INTEGER DEFAULT 0,
  ats_feedback JSONB,
  uploaded_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skills (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  skill_name VARCHAR(255) NOT NULL,
  proficiency_level VARCHAR(50) DEFAULT 'beginner',
  category VARCHAR(100),
  source VARCHAR(100) DEFAULT 'manual',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  project_name VARCHAR(255) NOT NULL,
  description TEXT,
  technologies TEXT[],
  github_link VARCHAR(500),
  live_link VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS certifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  cert_name VARCHAR(255) NOT NULL,
  issuer VARCHAR(255),
  issue_date DATE,
  expiry_date DATE,
  credential_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS readiness_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  overall_score INTEGER DEFAULT 0,
  dsa_score INTEGER DEFAULT 0,
  project_score INTEGER DEFAULT 0,
  resume_score INTEGER DEFAULT 0,
  certification_score INTEGER DEFAULT 0,
  github_score INTEGER DEFAULT 0,
  github_data JSONB,
  calculated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS target_companies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name VARCHAR(255) NOT NULL,
  required_dsa_level VARCHAR(100),
  min_projects INTEGER DEFAULT 2,
  required_technologies TEXT[],
  required_subjects TEXT[],
  avg_package_lpa DECIMAL(5,2),
  difficulty_level VARCHAR(50),
  interview_rounds JSONB
);

CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  company_name VARCHAR(255) NOT NULL,
  role VARCHAR(255),
  status VARCHAR(100) DEFAULT 'applied',
  applied_date DATE DEFAULT CURRENT_DATE,
  notes TEXT,
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS roadmap_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  target_company VARCHAR(255),
  target_role VARCHAR(255),
  roadmap_data JSONB,
  generated_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO target_companies (company_name, required_dsa_level, min_projects, required_technologies, required_subjects, avg_package_lpa, difficulty_level, interview_rounds)
VALUES
  ('Google', 'expert', 5, ARRAY['Python','Java','C++','System Design','Distributed Systems'], ARRAY['OS','DBMS','CN','Algorithms'], 45.0, 'very_hard', '["DSA Round","System Design","Behavioral","Googliness"]'),
  ('Microsoft', 'advanced', 4, ARRAY['C#','Java','Python','Azure','System Design'], ARRAY['OS','DBMS','CN','OOP'], 40.0, 'hard', '["Coding Round","Design Round","Behavioral"]'),
  ('Amazon', 'advanced', 4, ARRAY['Java','Python','AWS','Microservices'], ARRAY['OS','DBMS','Leadership Principles'], 38.0, 'hard', '["OA","Coding","System Design","Bar Raiser"]'),
  ('Adobe', 'intermediate', 3, ARRAY['JavaScript','React','Java','Creative Cloud APIs'], ARRAY['OOP','DBMS','Web Technologies'], 28.0, 'medium', '["Coding Round","Technical Interview","HR"]'),
  ('Atlassian', 'intermediate', 3, ARRAY['Java','Python','React','Jira APIs'], ARRAY['OOP','DBMS','Agile'], 32.0, 'medium', '["Values Interview","System Design","Coding"]')
ON CONFLICT DO NOTHING;