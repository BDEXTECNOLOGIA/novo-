import NodeCache from 'node-cache';
import { Logger } from './logger.js';

export class Cache {
    constructor() {
        this.logger = new Logger();
        this.cache = new NodeCache({ 
            stdTTL: parseInt(process.env.CACHE_TTL) || 3600,
            checkperiod: 600
        });
    }

    async get(key) {
        return this.cache.get(key);
    }

    async set(key, value, ttl = null) {
        return this.cache.set(key, value, ttl);
    }

    async del(key) {
        return this.cache.del(key);
    }

    async getOrSet(key, fetchFunction, ttl = null) {
        const cached = await this.get(key);
        if (cached !== undefined) return cached;
        
        const value = await fetchFunction();
        await this.set(key, value, ttl);
        return value;
    }

    async connect() {
        this.logger.info('✅ Cache initialized');
    }

    async disconnect() {
        this.cache.flushAll();
        this.logger.info('✅ Cache disconnected');
    }
}