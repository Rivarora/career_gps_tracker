const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

async function initializeDatabase() {
  try {
    console.log('Connecting to database...');
    const client = await pool.connect();
    console.log('✓ Connected to database');

    const schemaPath = path.join(__dirname, 'src/config/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');

    console.log('Running schema initialization...');
    await client.query(schema);
    console.log('✓ Database schema initialized successfully');

    client.release();
    await pool.end();
    console.log('✓ Database initialization complete');
    process.exit(0);
  } catch (err) {
    console.error('✗ Database initialization failed:', err);
    process.exit(1);
  }
}

initializeDatabase();
