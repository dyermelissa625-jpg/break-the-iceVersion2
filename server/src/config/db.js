const { Pool } = require('pg');


const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgresql://postgres:scFkXPqEptxGGSsmCEDaTCiOmAyLMqpE@postgres.railway.internal:5432/railway'
});

pool.on('connect', () => {
  console.log('Connected to PostgreSQL');
});

module.exports = pool;