const path = require('path');
const { Sequelize } = require('sequelize');
const dotenv = require('dotenv');

// ensure env loaded if this module is required directly
dotenv.config();

const dialect = (process.env.DB_DIALECT || 'sqlite').toLowerCase();

function makeSqlite() {
  const DB_PATH = path.resolve(__dirname, '../../data/db.sqlite');
  return new Sequelize({
    dialect: 'sqlite',
    storage: process.env.DB_STORAGE || DB_PATH,
    logging: (process.env.LOG_SQL === 'true' || process.env.NODE_ENV === 'development') ? console.log : false,
  });
}

function makePostgres() {
  // support DATABASE_URL (e.g. Heroku) or individual vars
  const databaseUrl = process.env.DATABASE_URL;
  if (databaseUrl) {
    return new Sequelize(databaseUrl, {
      dialect: 'postgres',
      protocol: 'postgres',
      dialectOptions: process.env.DB_SSL === 'true' ? { ssl: { require: true, rejectUnauthorized: false } } : {},
      logging: (process.env.LOG_SQL === 'true' || process.env.NODE_ENV === 'development') ? console.log : false,
    });
  }

  const name = process.env.DB_NAME || process.env.PGDATABASE;
  const user = process.env.DB_USER || process.env.PGUSER;
  const pass = process.env.DB_PASS || process.env.PGPASSWORD;
  const host = process.env.DB_HOST || process.env.PGHOST || 'localhost';
  const port = process.env.DB_PORT || process.env.PGPORT || 5432;

  return new Sequelize(name, user, pass, {
    host,
    port,
    dialect: 'postgres',
    dialectOptions: process.env.DB_SSL === 'true' ? { ssl: { require: true, rejectUnauthorized: false } } : {},
    logging: (process.env.LOG_SQL === 'true' || process.env.NODE_ENV === 'development') ? console.log : false,
  });
}

let sequelize;
if (dialect === 'postgres' || dialect === 'pg') {
  sequelize = makePostgres();
} else {
  sequelize = makeSqlite();
}

module.exports = sequelize;
