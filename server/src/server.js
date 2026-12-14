const app = require('./app');
const { env, validateEnv } = require('./config/env');
const { connectDB } = require('./config/db');

async function startServer() {
  validateEnv();
  await connectDB(env.mongoUri);
  console.log('Connected to MongoDB');

  app.listen(env.port, () => {
    console.log(`StockPilot server running on http://localhost:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
