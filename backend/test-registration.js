const pool = require('./src/config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

async function testRegistration() {
  try {
    console.log('Testing registration logic...');
    
    // Test database connection
    console.log('1. Testing database connection...');
    const testQuery = await pool.query('SELECT NOW()');
    console.log('✓ Database connected:', testQuery.rows[0]);
    
    // Test bcrypt
    console.log('\n2. Testing bcrypt...');
    const password = 'testpass123';
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(password, salt);
    console.log('✓ Password hashed:', hash.substring(0, 20) + '...');
    
    // Test JWT
    console.log('\n3. Testing JWT...');
    const token = jwt.sign({ userId: 'test-id', email: 'test@example.com' }, process.env.JWT_SECRET, { expiresIn: '7d' });
    console.log('✓ JWT created:', token.substring(0, 20) + '...');
    
    // Test insert
    console.log('\n4. Testing user insert...');
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, college, branch, graduation_year, cgpa, target_company, target_role)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id, name, email`,
      ['Debug User', 'debug@test.com', hash, 'Test University', 'CS', 2024, 3.5, 'Google', 'Engineer']
    );
    console.log('✓ User inserted:', result.rows[0]);
    
    console.log('\n✓ All tests passed!');
    process.exit(0);
  } catch (err) {
    console.error('✗ Error:', err.message);
    console.error(err.stack);
    process.exit(1);
  }
}

testRegistration();
