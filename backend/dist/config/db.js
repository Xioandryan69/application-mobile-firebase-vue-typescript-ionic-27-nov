import { Pool } from 'pg';
import dotenv from 'dotenv';
dotenv.config();
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
    throw new Error('DATABASE_URL est manquant dans les variables d’environnement.');
}
const isNeonOrProduction = process.env.NODE_ENV === 'production' || connectionString.includes('neon.tech');
export const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 10_000,
});
//# sourceMappingURL=db.js.map