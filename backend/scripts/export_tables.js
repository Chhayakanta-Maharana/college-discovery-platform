const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const client = new Client({ connectionString: process.env.DATABASE_URL });

(async () => {
  try {
    await client.connect();
    const backupsDir = path.join(__dirname, '..', 'backups');
    if (!fs.existsSync(backupsDir)) fs.mkdirSync(backupsDir);

    const tables = ['users','colleges','courses','reviews','saved_colleges'];
    for (const t of tables) {
      const res = await client.query(`SELECT * FROM ${t};`);
      const file = path.join(backupsDir, `${t}_${Date.now()}.json`);
      fs.writeFileSync(file, JSON.stringify(res.rows, null, 2));
      console.log(`Wrote ${res.rows.length} rows to ${file}`);
    }
    console.log('Export complete.');
  } catch (e) {
    console.error('ERROR', e.message || e);
    process.exit(1);
  } finally {
    await client.end();
  }
})();
