import dotenv from 'dotenv';
dotenv.config();

import createApp from './app';
import sequelize from './config/database';

const PORT = Number(process.env.PORT) || 3000;

const bootstrap = async (): Promise<void> => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    const app = createApp();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📋 Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('❌ Unable to start server:', error);
    process.exit(1);
  }
};

bootstrap();
