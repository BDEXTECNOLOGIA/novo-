import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { Logger } from './logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export class DatabaseManager {
    constructor() {
        this.logger = new Logger();
        this.dbPath = path.resolve(process.env.DB_PATH || 'ster_ia.db');
        this.connection = null;
    }

    async connect() {
        try {
            this.connection = new Database(this.dbPath, {
                verbose: process.env.NODE_ENV === 'development' ? console.log : null
            });
            
            await this.initTables();
            this.logger.info('✅ Database connected successfully');
            
        } catch (error) {
            this.logger.error('Database connection failed:', error);
            throw error;
        }
    }

    async initTables() {
        this.connection.exec(`
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT,
                phone_number TEXT UNIQUE,
                preferences TEXT DEFAULT '{}',
                created_at INTEGER DEFAULT (strftime('%s', 'now')),
                last_seen INTEGER DEFAULT (strftime('%s', 'now'))
            );

            CREATE TABLE IF NOT EXISTS messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                content TEXT,
                message_type TEXT DEFAULT 'text',
                timestamp INTEGER DEFAULT (strftime('%s', 'now')),
                FOREIGN KEY (user_id) REFERENCES users (id)
            );

            CREATE TABLE IF NOT EXISTS reminders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                content TEXT,
                due_date INTEGER,
                completed INTEGER DEFAULT 0,
                created_at INTEGER DEFAULT (strftime('%s', 'now')),
                FOREIGN KEY (user_id) REFERENCES users (id)
            );

            CREATE TABLE IF NOT EXISTS notes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                content TEXT,
                created_at INTEGER DEFAULT (strftime('%s', 'now')),
                FOREIGN KEY (user_id) REFERENCES users (id)
            );

            CREATE TABLE IF NOT EXISTS cache (
                key TEXT PRIMARY KEY,
                value TEXT,
                expires_at INTEGER,
                created_at INTEGER DEFAULT (strftime('%s', 'now'))
            );

            CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone_number);
            CREATE INDEX IF NOT EXISTS idx_messages_user ON messages(user_id);
            CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON messages(timestamp);
            CREATE INDEX IF NOT EXISTS idx_reminders_due ON reminders(due_date);
            CREATE INDEX IF NOT EXISTS idx_cache_expires ON cache(expires_at);
        `);
    }

    async query(sql, params = []) {
        try {
            const stmt = this.connection.prepare(sql);
            return params.length > 0 ? stmt.all(...params) : stmt.all();
        } catch (error) {
            this.logger.error('Database query failed:', error, sql, params);
            throw error;
        }
    }

    async run(sql, params = []) {
        try {
            const stmt = this.connection.prepare(sql);
            return stmt.run(...params);
        } catch (error) {
            this.logger.error('Database run failed:', error, sql, params);
            throw error;
        }
    }

    async getUserByPhone(phoneNumber) {
        const result = await this.query(
            'SELECT * FROM users WHERE phone_number = ?',
            [phoneNumber]
        );
        return result[0] || null;
    }

    async createUser(userData) {
        const { id, phone_number, name = '' } = userData;
        await this.run(
            'INSERT INTO users (id, phone_number, name) VALUES (?, ?, ?)',
            [id, phone_number, name]
        );
        return this.getUserByPhone(phone_number);
    }

    async disconnect() {
        if (this.connection) {
            this.connection.close();
            this.logger.info('✅ Database disconnected');
        }
    }
}