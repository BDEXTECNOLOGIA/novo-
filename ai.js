import { OpenAI } from 'openai';
import { Logger } from '../utils/logger.js';

export class AIPlugin {
    name = 'ai';
    
    constructor() {
        this.logger = new Logger();
        this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        this.model = process.env.OPENAI_MODEL || 'gpt-4o';
        this.maxTokens = parseInt(process.env.MAX_TOKENS) || 1000;
    }

    async init() {
        this.logger.info('AI Plugin initialized');
    }

    async handleMessage(message, context) {
        const text = message.body.toLowerCase();
        
        // Check if this is a general conversation that AI should handle
        if (this.shouldHandleMessage(text)) {
            try {
                const response = await this.generateResponse(message, context);
                return { handled: true, response };
            } catch (error) {
                this.logger.error('AI response generation failed:', error);
                return { handled: false };
            }
        }
        
        return { handled: false };
    }

    shouldHandleMessage(text) {
        // Don't handle specific commands that other plugins should handle
        const excludedPatterns = [
            /^\/?anota/,
            /^\/?lembrete/,
            /^\/?pdf/,
            /^\/?imagem/,
            /^\/?agenda/,
            /^\/?clima/,
            /^\/?dólar/,
            /^\/?pesquisa/
        ];

        return !excludedPatterns.some(pattern => pattern.test(text));
    }

    async generateResponse(message, context) {
        const userContext = await context.memory.getContext(message.from);
        
        const messages = [
            {
                role: 'system',
                content: `Você é a Ster, uma IA assistente inteligente, prestativa e amigável.
                Data atual: ${new Date().toLocaleString('pt-BR')}
                Contexto da conversa: ${JSON.stringify(userContext.messages.slice(-5))}
                Responda de forma natural e útil.`
            },
            {
                role: 'user',
                content: message.body
            }
        ];

        const completion = await this.openai.chat.completions.create({
            model: this.model,
            messages: messages,
            max_tokens: this.maxTokens,
            temperature: 0.7
        });

        const response = completion.choices[0]?.message?.content;
        
        // Update context with AI response
        await context.memory.updateUserContext(message.from, response);

        return response || 'Desculpe, não consegui gerar uma resposta.';
    }

    async destroy() {
        this.logger.info('AI Plugin destroyed');
    }
}

export default AIPlugin;