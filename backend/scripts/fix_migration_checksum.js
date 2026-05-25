const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Client } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

(async () => {
  const migPath = path.join(__dirname, '..', 'prisma', 'migrations', '20260525000000_init', 'migration.sql');
  if (!fs.existsSync(migPath)) {
    console.error('Migration file not found:', migPath);
    process.exit(1);
  }
  const data = fs.readFileSync(migPath);
  const hash = crypto.createHash('sha256').update(data).digest('hex');
  console.log('Computed sha256:', hash);

  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const res = await client.query('select id, migration_name, checksum, finished_at from "_prisma_migrations" where migration_name=$1', ['20260525000000_init']);
    console.log('Existing row:', res.rows);
    if (res.rows.length === 0) {
      console.error('No migration row found to update');
      process.exit(1);
    }
    // Backup current row
    fs.writeFileSync(path.join(__dirname, 'migration_row_backup.json'), JSON.stringify(res.rows, null, 2));
    const updateRes = await client.query('update "_prisma_migrations" set checksum=$1 where migration_name=$2', [hash, '20260525000000_init']);
    console.log('Updated migration checksum, rowCount:', updateRes.rowCount);

  } catch (e) {
    console.error('ERROR', e.message || e);
    process.exit(1);
  } finally {
    await client.end();
  }
})();
