import { create } from '@wppconnect-team/wppconnect';
import { PluginManager } from '../plugins/index.js';
import { DatabaseManager } from '../utils/database.js';
import { Cache } from '../utils/cache.js';
import { Logger } from '../utils/logger.js';
import { MemoryManager } from './memory.js';
import { Validator } from './validator.js';

export class SterIA {
    constructor() {
        this.logger = new Logger();
        this.db = new DatabaseManager();
        this.cache = new Cache();
        this.memory = new MemoryManager();
        this.validator = new Validator();
        this.plugins = new PluginManager();
        this.client = null;
        this.isRunning = false;
    }

    async start() {
        if (this.isRunning) {
            this.logger.warn('Ster IA is already running');
            return;
        }

        try {
            this.logger.info('Initializing Ster IA Professional...');
            
            // Initialize core components
            await this.db.connect();
            await this.cache.connect();
            await this.memory.init();
            await this.plugins.load();
            
            // Initialize WhatsApp client
            this.client = await create({
                session: process.env.WA_SESSION_NAME || 'ster_ia_pro',
                headless: process.env.WA_HEADLESS !== 'false',
                catchQR: (base64Qr, asciiQR) => {
                    this.logger.info('QR Code generated. Please scan with WhatsApp:');
                    console.log(asciiQR);
                },
                logQR: false,
                browserArgs: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--single-process',
                    '--disable-gpu'
                ],
                puppeteerOptions: {
                    args: ['--no-sandbox', '--disable-setuid-sandbox']
                }
            });

            this.setupEventListeners();
            this.startBackgroundTasks();
            
            this.isRunning = true;
            this.logger.info('✅ Ster IA Professional started successfully');

        } catch (error) {
            this.logger.error('Failed to start Ster IA:', error);
            throw error;
        }
    }

    setupEventListeners() {
        this.client.onMessage(async (message) => {
            if (message.isStatus || message.fromMe) return;

            try {
                // Validate message
                const validation = await this.validator.validateMessage(message);
                if (!validation.valid) {
                    this.logger.warn(`Message validation failed: ${validation.reason}`);
                    return;
                }

                // Update user memory
                await this.memory.updateUserContext(message.from, message.body);

                // Process through plugins
                const response = await this.plugins.processMessage(message, {
                    client: this.client,
                    memory: this.memory,
                    db: this.db,
                    cache: this.cache
                });

                if (response) {
                    await this.client.sendText(message.from, response);
                }

            } catch (error) {
                this.logger.error('Error processing message:', error);
                await this.client.sendText(message.from, 
                    '❌ Desculpe, ocorreu um erro ao processar sua mensagem.');
            }
        });

        this.client.onStreamChange((state) => {
            this.logger.info(`WhatsApp connection state: ${state}`);
        });

        this.client.onDisconnected((reason) => {
            this.logger.warn(`WhatsApp disconnected: ${reason}`);
            this.isRunning = false;
        });
    }

    startBackgroundTasks() {
        // Cleanup memory every hour
        setInterval(() => this.memory.cleanupOldContexts(), 3600000);
        
        // Check reminders every minute
        setInterval(() => this.checkReminders(), 60000);
        
        this.logger.info('✅ Background tasks started');
    }

    async checkReminders() {
        try {
            const remindersPlugin = this.plugins.getPlugin('reminders');
            if (remindersPlugin && typeof remindersPlugin.checkReminders === 'function') {
                await remindersPlugin.checkReminders(this.client);
            }
        } catch (error) {
            this.logger.error('Error checking reminders:', error);
        }
    }

    async stop() {
        this.logger.info('Shutting down Ster IA...');
        this.isRunning = false;

        try {
            if (this.client) {
                await this.client.close();
                this.logger.info('WhatsApp client closed');
            }

            await this.plugins.unload();
            await this.memory.cleanup();
            await this.db.disconnect();
            await this.cache.disconnect();

            this.logger.info('✅ Ster IA shut down successfully');
        } catch (error) {
            this.logger.error('Error during shutdown:', error);
        }
    }

    getStatus() {
        return {
            isRunning: this.isRunning,
            pluginsLoaded: this.plugins.getLoadedCount(),
            memoryUsage: process.memoryUsage(),
            uptime: process.uptime()
        };
    }
}