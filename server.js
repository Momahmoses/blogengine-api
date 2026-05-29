'use strict';

require('dotenv').config();
const app = require('./src/app');
const { testConnection } = require('./src/config/database');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5002;

async function bootstrap() {
  await testConnection();
  const server = app.listen(PORT, () => {
    logger.info(`BlogEngine API running on port ${PORT} [${process.env.NODE_ENV}]`);
  });
  process.on('unhandledRejection', (err) => {
    logger.error('Unhandled Rejection:', err);
    server.close(() => process.exit(1));
  });
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}

bootstrap();
