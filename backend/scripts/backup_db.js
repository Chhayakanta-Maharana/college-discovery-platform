const fs = require('fs');
const { spawnSync } = require('child_process');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) {
  console.error('DATABASE_URL not found in .env');
  process.exit(1);
}

const url = new URL(dbUrl);
const user = url.username;
const password = decodeURIComponent(url.password);
const host = url.hostname;
const port = url.port || '5432';
const dbName = url.pathname.replace(/^\//, '').split('?')[0];

const backupsDir = path.join(__dirname, '..', 'backups');
if (!fs.existsSync(backupsDir)) fs.mkdirSync(backupsDir);
const outFile = path.join(backupsDir, `collegedunia_db_${Date.now()}.dump`);

console.log('Running pg_dump to', outFile);

const args = ['-U', user, '-h', host, '-p', port, '-F', 'c', '-d', dbName, '-f', outFile];

const env = Object.assign({}, process.env, { PGPASSWORD: password });

const res = spawnSync('pg_dump', args, { env, stdio: 'inherit' });

if (res.error) {
  console.error('pg_dump failed to run:', res.error);
  process.exit(1);
}

if (res.status !== 0) {
  console.error('pg_dump exited with status', res.status);
  process.exit(res.status);
}

console.log('Backup created at', outFile);
