import { Sequelize } from 'sequelize';
import { env } from './env';

export const sequelize = new Sequelize({
  dialect: 'postgres',
  host: env.db.host,
  port: env.db.port,
  database: env.db.name,
  username: env.db.user,
  password: env.db.password,
  logging: env.isProduction ? false : (msg) => {
    if (process.env.SEQUELIZE_LOG === 'true') console.log(msg);
  },
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000,
  },
  define: {
    underscored: true,
    timestamps: true,
  },
});

export async function assertDatabaseConnection(): Promise<void> {
  await sequelize.authenticate();
}
