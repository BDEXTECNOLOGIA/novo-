// moderation.js
import { OpenAI } from 'openai';
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Verifica se uma mensagem contém conteúdo impróprio
 * Retorna: { flagged: boolean, categories: array de motivos (ex: hate, sexual, etc) }
 */
export async function checkModeration(texto) {
  try {
    const resp = await openai.moderations.create({ input: texto });
    const result = resp.results[0];
    return {
      flagged: result.flagged,
      categories: Object.entries(result.categories)
        .filter(([cat, val]) => val)
        .map(([cat]) => cat)
    };
  } catch (err) {
    console.error('Erro no moderation:', err);
    // Em caso de erro, melhor liberar do que travar tudo
    return { flagged: false, categories: [] };
  }
}

export default ModerationPlugin;
