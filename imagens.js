/* INÍCIO DO ARQUIVO imagens.js (VERSÃO CORRIGIDA) */

import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { OpenAI } from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Busca um link de imagem válido no Google.
 * Retorna a URL da imagem, ou null se não encontrar.
 */
export async function buscarImagemGoogle(termo) {
    if (!process.env.GOOGLE_API_KEY || !process.env.GOOGLE_CSE_ID) {
        console.error("API de busca do Google não configurada.");
        return null;
    }
    try {
        const url = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(termo)}&cx=${process.env.GOOGLE_CSE_ID}&key=${process.env.GOOGLE_API_KEY}&searchType=image&num=5`;
        const { data } = await axios.get(url);

        if (!data.items || data.items.length === 0) return null;

        // Itera sobre os resultados para encontrar uma imagem válida que não seja .webp (problemático)
        for (const item of data.items) {
            const imageUrl = item.link;
            if (imageUrl && !imageUrl.endsWith('.webp')) {
                return imageUrl; // Retorna a URL da primeira imagem válida
            }
        }
        return data.items[0].link; // Se todas forem .webp, tenta a primeira mesmo assim
    } catch (err) {
        console.error('Erro na API de busca de imagens do Google:', err.message);
        return null;
    }
}

/**
 * Gera uma imagem via DALL-E a partir de um prompt, com melhorias de qualidade.
 * Retorna a URL da imagem gerada.
 */
export async function gerarImagemIA(prompt) {
    try {
        const enhancedPrompt = `${prompt}, 4k, ultra detalhado, fotorrealista`;
        const response = await openai.images.generate({
            model: "dall-e-3", prompt: enhancedPrompt, n: 1, size: "1024x1024", quality: "hd", response_format: "url"
        });
        return response.data[0].url;
    } catch (e) {
        console.error('Erro ao gerar imagem IA:', e.message);
        return 'https://via.placeholder.com/512x512.png?text=Falha+ao+gerar+imagem';
    }
}

/**
 * Analisa uma imagem fornecida e retorna sua descrição.
 */
export async function analisarImagemGPT4o(imagemBuffer, prompt) {
    try {
        const imageBase64 = imagemBuffer.toString('base64');
        const response = await openai.chat.completions.create({
            model: 'gpt-4o',
            messages: [{
                role: 'user',
                content: [
                    { type: 'text', text: prompt || 'Descreva esta imagem em detalhes, focando nos elementos principais.' },
                    { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
                ]
            }],
            max_tokens: 500
        });
        return response.choices[0].message.content.trim();
    } catch (err) {
        console.error('Erro ao analisar imagem:', err.message);
        return "Não consegui analisar a imagem. Ocorreu um erro.";
    }
}
export default ImagesPlugin;

export default ImagesPlugin;

export default ImagesPlugin;

export default ImagesPlugin;
