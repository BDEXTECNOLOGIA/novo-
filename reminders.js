import { Logger } from '../utils/logger.js';

export class RemindersPlugin {
    name = 'reminders';
    
    constructor() {
        this.logger = new Logger();
    }

    async init() {
        this.logger.info('Reminders Plugin initialized');
    }

    async handleMessage(message, context) {
        const text = message.body.toLowerCase();
        
        if (text.includes('lembrete') || text.includes('lembra-me') || text.includes('alarme')) {
            return this.handleReminder(message, context);
        }
        
        return { handled: false };
    }

    async handleReminder(message, context) {
        const text = message.body;
        const userId = message.from;
        
        // Extrai detalhes do lembrete (implementação simplificada)
        const reminderText = text.replace(/lembrete|lembra-me|alarme/gi, '').trim();
        
        if (!reminderText) {
            return { handled: true, response: '❌ Por favor, especifique o lembrete. Ex: "Lembrete de estudar às 15h"' };
        }

        try {
            // Salva no banco de dados
            await context.db.run(
                'INSERT INTO reminders (user_id, content, due_date) VALUES (?, ?, ?)',
                [userId, reminderText, Date.now() + 3600000] // 1 hora padrão
            );

            return { handled: true, response: '✅ Lembrete criado com sucesso! Eu vou te avisar.' };
            
        } catch (error) {
            this.logger.error('Error creating reminder:', error);
            return { handled: true, response: '❌ Erro ao criar lembrete.' };
        }
    }

    async checkReminders(client) {
        try {
            const now = Date.now();
            const reminders = await context.db.query(
                'SELECT * FROM reminders WHERE due_date <= ? AND completed = 0',
                [now]
            );

            for (const reminder of reminders) {
                await client.sendText(
                    reminder.user_id,
                    `🔔 Lembrete: ${reminder.content}`
                );
                
                await context.db.run(
                    'UPDATE reminders SET completed = 1 WHERE id = ?',
                    [reminder.id]
                );
            }
        } catch (error) {
            this.logger.error('Error checking reminders:', error);
        }
    }

    async destroy() {
        this.logger.info('Reminders Plugin destroyed');
    }
}

export default RemindersPlugin;