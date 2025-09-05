// Este arquivo contém a configuração principal do projeto, incluindo variáveis de ambiente.

const config = {
    port: process.env.PORT || 3000,
    dbUrl: process.env.DB_URL || 'mongodb://localhost:27017/ster_ia',
    apiKeys: {
        openai: process.env.OPENAI_API_KEY || '',
        google: process.env.GOOGLE_API_KEY || ''
    },
    cacheTTL: process.env.CACHE_TTL || 3600 // Tempo em segundos
};

module.exports = config;