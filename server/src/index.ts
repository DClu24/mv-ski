import dotenv from 'dotenv';
import app from './app';
import pool from './db';

dotenv.config();

const PORT = process.env.PORT || 3001;

async function start() {
  try {
    // Test database connection
    await pool.query('SELECT 1');
    console.log('✓ Database connected');

    app.listen(PORT, () => {
      console.log(`✓ Server running on port ${PORT}`);
      console.log(`✓ API available at http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();
