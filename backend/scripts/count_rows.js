const { Client } = require('pg');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

(async () => {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const tables = ['users','colleges','courses','reviews','saved_colleges'];
    for (const t of tables) {
      const res = await client.query(`SELECT COUNT(*) AS cnt FROM ${t};`);
      console.log(`${t}: ${res.rows[0].cnt}`);
    }
  } catch (e) {
    console.error(e.message || e);
  } finally {
    await client.end();
  }
})();
