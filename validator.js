import { Logger } from '../utils/logger.js';

export class Validator {
    constructor() {
        this.logger = new Logger();
        this.spamPatterns = [
            /http[s]?:\/\/[^\s]+/gi,
            /[0-9]{10,}/g,
            /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{5,}/g
        ];
        this.lastMessages = new Map();
    }

    async validateMessage(message) {
        // Check for empty message
        if (!message.body || message.body.trim().length === 0) {
            return { valid: false, reason: 'Empty message' };
        }

        // Check message length
        if (message.body.length > 1000) {
            return { valid: false, reason: 'Message too long' };
        }

        // Check for spam patterns
        if (this.isSpam(message.body)) {
            return { valid: false, reason: 'Spam detected' };
        }

        // Check rate limiting
        if (await this.isRateLimited(message.from)) {
            return { valid: false, reason: 'Rate limited' };
        }

        return { valid: true };
    }

    isSpam(text) {
        return this.spamPatterns.some(pattern => pattern.test(text));
    }

    async isRateLimited(userId) {
        const now = Date.now();
        const lastMessage = this.lastMessages.get(userId) || 0;
        
        if (now - lastMessage < 1000) { // 1 second between messages
            return true;
        }
        
        this.lastMessages.set(userId, now);
        return false;
    }

    async cleanupOldEntries() {
        const now = Date.now();
        for (const [userId, timestamp] of this.lastMessages.entries()) {
            if (now - timestamp > 60000) { // 1 minute
                this.lastMessages.delete(userId);
            }
        }
    }
}