/* INÍCIO DO ARQUIVO buscasTempoReal.js (VERSÃO DEFINITIVA) */

import axios from 'axios';

async function buscarClima(cidade) {
    if (!process.env.OPENWEATHER_API_KEY) return 'API de clima não configurada.';
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(cidade)}&appid=${process.env.OPENWEATHER_API_KEY}&units=metric&lang=pt_br`;
        const { data } = await axios.get(url);
        return `Clima em ${data.name}: ${data.weather[0].description}, temperatura de ${data.main.temp}°C (sensação de ${data.main.feels_like}°C).`;
    } catch { return `Não consegui obter o clima para "${cidade}".`; }
}

async function buscarCotacaoMoedaAPI() {
    try {
        const { data } = await axios.get('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL');
        const dolar = data['USDBRL'];
        const euro = data['EURBRL'];
        return `Dólar hoje: R$ ${parseFloat(dolar.bid).toFixed(2)}. Euro hoje: R$ ${parseFloat(euro.bid).toFixed(2)}.`;
    } catch { return 'Erro ao buscar cotação das moedas.'; }
}

async function buscarNoGoogle(termo) {
    if (!process.env.GOOGLE_API_KEY || !process.env.GOOGLE_CSE_ID) return "API de busca do Google não configurada.";
    try {
        const url = `https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(termo)}&cx=${process.env.GOOGLE_CSE_ID}&key=${process.env.GOOGLE_API_KEY}`;
        const { data } = await axios.get(url);
        if (!data.items || !data.items.length) return `Não encontrei resultados para "${termo}".`;
        return data.items.slice(0, 3).map(item => `Título: ${item.title}\nLink: ${item.link}\nResumo: ${item.snippet}`).join('\n---\n');
    } catch (e) {
        console.error("Erro na busca do Google:", e);
        return "Tive um problema ao acessar a busca na web.";
    }
}

export async function buscarInformacao(termo, tipo) {
    // Remove palavras de comando para limpar o termo da busca
    const termoLimpo = termo.replace(/(clima em|previsão do tempo para|cotação do|notícias sobre|mapa de|endereço de|placar do|resultado do|o que fazer em|pontos turísticos de|onde fica)/i, '').trim();

    switch (tipo) {
        case 'clima':
            return await buscarClima(termoLimpo);
        case 'dolar':
            return await buscarCotacaoMoedaAPI();
        case 'noticia':
            return `Principais notícias encontradas sobre "${termoLimpo}":\n${await buscarNoGoogle(`notícias ${termoLimpo}`)}`;
        
        // ===== AQUI ESTÁ A CORREÇÃO =====
        case 'mapa':
            const query = encodeURIComponent(termoLimpo);
            const linkMapaCorreto = `https://www.google.com/maps/search/?api=1&query=${query}`;
            return `Claro! Aqui está o link para "${termoLimpo}" no Google Maps:\n${linkMapaCorreto}`;
        // ================================

        case 'esporte':
            return `Resultados de busca para "${termoLimpo}":\n${await buscarNoGoogle(termo)}`;
        case 'turismo':
            return `Sugestões sobre o que fazer em "${termoLimpo}":\n${await buscarNoGoogle(`o que fazer em ${termoLimpo}`)}`;
        default: // Busca genérica para 'conversa' ou outros casos
            return `Resultado da busca na web por "${termo}":\n${await buscarNoGoogle(termo)}`;
    }
}
export default SearchPlugin;
