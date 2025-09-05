import { Logger } from '../utils/logger.js';

export class MemoryManager {
    constructor() {
        this.logger = new Logger();
        this.userContexts = new Map();
        this.groupContexts = new Map();
        this.maxContextSize = parseInt(process.env.MAX_CONTEXT_SIZE) || 10;
        this.cleanupInterval = null;
    }

    async init() {
        this.cleanupInterval = setInterval(() => this.cleanupOldContexts(), 3600000);
        this.logger.info('Memory manager initialized');
    }

    async updateUserContext(userId, message) {
        if (!this.userContexts.has(userId)) {
            this.userContexts.set(userId, {
                messages: [],
                preferences: {},
                lastInteraction: Date.now(),
                voicePreference: 'shimmer'
            });
        }

        const context = this.userContexts.get(userId);
        context.messages.push({
            content: message,
            timestamp: Date.now(),
            role: 'user'
        });

        // Keep only recent messages
        if (context.messages.length > this.maxContextSize) {
            context.messages = context.messages.slice(-this.maxContextSize);
        }

        context.lastInteraction = Date.now();
        this.userContexts.set(userId, context);
    }

    async getContext(userId) {
        return this.userContexts.get(userId) || {
            messages: [],
            preferences: {},
            lastInteraction: Date.now(),
            voicePreference: 'shimmer'
        };
    }

    async updatePreference(userId, key, value) {
        const context = await this.getContext(userId);
        context.preferences[key] = value;
        this.userContexts.set(userId, context);
    }

    async cleanupOldContexts() {
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;

        for (const [userId, context] of this.userContexts.entries()) {
            if (now - context.lastInteraction > twentyFourHours) {
                this.userContexts.delete(userId);
                this.logger.debug(`Cleaned up context for user: ${userId}`);
            }
        }
    }

    async cleanup() {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval);
        }
        this.userContexts.clear();
        this.groupContexts.clear();
        this.logger.info('Memory manager cleaned up');
    }
}