import pg from 'pg';

const { Pool, types } = pg;

// Return COUNT(*) and similar as numbers, as SQLite did
types.setTypeParser(20, (v) => parseInt(v, 10));

let pool = null;

// Converts "WHERE a = ? AND b = ?" into "WHERE a = $1 AND b = $2"
function toPg(sql) {
  let i = 0;
  return sql.replace(/\?/g, () => `$${++i}`);
}

function makeRunner(client) {
  return {
    prepare(sql) {
      const text = toPg(sql);
      return {
        async get(...params) {
          const r = await client.query(text, params);
          return r.rows[0];
        },
        async all(...params) {
          const r = await client.query(text, params);
          return r.rows;
        },
        async run(...params) {
          const r = await client.query(text, params);
          return { changes: r.rowCount };
        },
      };
    },
    async exec(sql) {
      await client.query(sql);
    },
  };
}

export function getDb() {
  if (!pool) {
    throw new Error('Database connection is not initialized.');
  }
  return makeRunner(pool);
}

// Use this when several queries must succeed or fail together
export async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(makeRunner(client));
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function isDbConnected() {
  try {
    if (!pool) return false;
    await pool.query('SELECT 1');
    return true;
  } catch {
    return false;
  }
}

export async function initDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set.');
  }
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
    max: 5,
  });
  await pool.query('SELECT 1');
  console.log('Supabase PostgreSQL database connected.');
  return getDb();
}
