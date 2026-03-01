/**
 * DB Initializer — creates tables if they don't exist.
 * Run once with: node --env-file=.env.local db/init.js
 */
const { createClient } = require('@libsql/client');

const urlStr = process.env.TURSO_DATABASE_URL?.trim();
const tokenStr = process.env.TURSO_AUTH_TOKEN?.trim();

const client = createClient({
  url: (urlStr && urlStr !== 'undefined') ? urlStr : 'file:./local.db',
  authToken: (tokenStr && tokenStr !== 'undefined') ? tokenStr : '',
});

async function init() {
  console.log('Initializing database tables...');

  await client.execute(`
    CREATE TABLE IF NOT EXISTS apps (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      description TEXT    NOT NULL DEFAULT '',
      download_url TEXT   NOT NULL,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS gmails (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      email      TEXT    NOT NULL UNIQUE,
      label      TEXT    NOT NULL DEFAULT '',
      created_at TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);

  await client.execute(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      password TEXT    NOT NULL
    )
  `);

  // Insert default password if the table is empty
  const res = await client.execute('SELECT COUNT(*) as count FROM admin_users');
  if (res.rows[0].count === 0) {
    await client.execute({
      sql: 'INSERT INTO admin_users (password) VALUES (?)',
      args: ['Knull@123']
    });
    console.log('Inserted default admin password.');
  }

  console.log('✅ Tables created (or already exist).');
  process.exit(0);
}

init().catch(err => {
  console.error('❌ DB init failed:', err.message);
  process.exit(1);
});
