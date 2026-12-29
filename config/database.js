const { Sequelize } = require("sequelize");
require("dotenv").config();

const isPostgres =
    Boolean(process.env.DATABASE_URL) ||
    process.env.DB_DIALECT === "postgres";

let pgModule;
if (isPostgres) {
    pgModule = require("pg");
}

const sequelize = process.env.DATABASE_URL
    ? new Sequelize(process.env.DATABASE_URL, {
          dialect: "postgres",
          dialectModule: pgModule,
          logging: false,
          dialectOptions: {
              ssl: {
                  require: true,
                  rejectUnauthorized: false
              }
          }
      })
    : new Sequelize(
          process.env.DB_NAME,
          process.env.DB_USER,
          process.env.DB_PASSWORD,
          {
              host: process.env.DB_HOST,
              port: process.env.DB_PORT,
              dialect: isPostgres ? "postgres" : "mysql",
              ...(isPostgres ? { dialectModule: pgModule } : {}),
              logging: false
          }
      );

module.exports = sequelize;
