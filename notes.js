import { Logger } from '../utils/logger.js';

export class NotesPlugin {
    name = 'notes';
    
    constructor() {
        this.logger = new Logger();
    }

    async init() {
        this.logger.info('Notes Plugin initialized');
    }

    async handleMessage(message, context) {
        const text = message.body.toLowerCase();
        
        if (text.startsWith('anota ') || text.startsWith('nota ') || text.includes('anotar')) {
            return this.handleNote(message, context);
        }
        
        if (text.includes('listar anotações') || text.includes('ver notas')) {
            return this.listNotes(message, context);
        }
        
        return { handled: false };
    }

    async handleNote(message, context) {
        const text = message.body;
        const userId = message.from;
        
        const noteText = text.replace(/anota|nota|anotar/gi, '').trim();
        
        if (!noteText) {
            return { handled: true, response: '❌ Por favor, especifique o que deseja anotar.' };
        }

        try {
            await context.db.run(
                'INSERT INTO notes (user_id, content) VALUES (?, ?)',
                [userId, noteText]
            );

            return { handled: true, response: '✅ Anotação salva com sucesso!' };
            
        } catch (error) {
            this.logger.error('Error saving note:', error);
            return { handled: true, response: '❌ Erro ao salvar anotação.' };
        }
    }

    async listNotes(message, context) {
        const userId = message.from;
        
        try {
            const notes = await context.db.query(
                'SELECT content, created_at FROM notes WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
                [userId]
            );

            if (notes.length === 0) {
                return { handled: true, response: '📝 Você não tem anotações salvas.' };
            }

            const notesList = notes.map((note, index) => 
                `${index + 1}. ${note.content} (${new Date(note.created_at).toLocaleDateString()})`
            ).join('\n');

            return { handled: true, response: `📝 Suas anotações:\n\n${notesList}` };
            
        } catch (error) {
            this.logger.error('Error listing notes:', error);
            return { handled: true, response: '❌ Erro ao listar anotações.' };
        }
    }

    async destroy() {
        this.logger.info('Notes Plugin destroyed');
    }
}

export default NotesPlugin;