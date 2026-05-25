const { Client } = require('pg');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const client = new Client({ connectionString: process.env.DATABASE_URL });

(async () => {
  try {
    await client.connect();
    console.log('Listing public tables...');
    const { rows: tables } = await client.query("select table_name from information_schema.tables where table_schema='public' order by table_name");
    console.log(JSON.stringify(tables, null, 2));

    console.log('\nChecking _prisma_migrations...');
    const { rows: migrations } = await client.query('select id, migration_name, checksum, finished_at from "_prisma_migrations" order by id');
    console.log(JSON.stringify(migrations, null, 2));
  } catch (e) {
    console.error('ERROR', e.message || e);
  } finally {
    await client.end();
  }
})();
