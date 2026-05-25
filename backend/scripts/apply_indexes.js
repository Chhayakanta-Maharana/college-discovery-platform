const { Client } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

(async () => {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const stmts = [
      'CREATE INDEX IF NOT EXISTS idx_colleges_ownership ON colleges(ownership);',
      'CREATE INDEX IF NOT EXISTS idx_colleges_state ON colleges(state);',
      'CREATE INDEX IF NOT EXISTS idx_colleges_stream ON colleges(stream);',
      'CREATE INDEX IF NOT EXISTS idx_courses_branch ON courses(branch);',
      'CREATE INDEX IF NOT EXISTS idx_courses_college_id ON courses(college_id);'
    ];
    for (const s of stmts) {
      await client.query(s);
      console.log('Ran:', s);
    }
    console.log('Indexes applied.');
  } catch (e) {
    console.error('ERROR', e.message || e);
  } finally {
    await client.end();
  }
})();
