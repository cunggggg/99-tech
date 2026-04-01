require('dotenv').config();

const baseConfig = {
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'products_db',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  dialect: 'postgres',
  logging: false,
  // ✅ Track which migrations have been run (stored in SequelizeMeta table)
  migrationStorage: 'sequelize',
  migrationStorageTableName: 'SequelizeMeta',
  // ✅ Track which seeds have been run (stored in SequelizeSeederMeta table)
  // → Running `db:seed:all` multiple times will NOT duplicate data
  seederStorage: 'sequelize',
  seederStorageTableName: 'SequelizeSeederMeta',
};

module.exports = {
  development: {
    ...baseConfig,
  },
  test: {
    ...baseConfig,
    database: (process.env.DB_NAME || 'products_db') + '_test',
  },
  production: {
    ...baseConfig,
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
  },
};
