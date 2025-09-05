import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { Logger } from '../src/utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const logger = new Logger();

// Carrega variáveis de ambiente
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

// Valida variáveis obrigatórias
const requiredEnvVars = ['OPENAI_API_KEY'];
const missingVars = [];

for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
        missingVars.push(envVar);
    }
}

if (missingVars.length > 0) {
    logger.error(`Missing required environment variables: ${missingVars.join(', ')}`);
    process.exit(1);
}

logger.info('✅ Environment variables loaded successfully');