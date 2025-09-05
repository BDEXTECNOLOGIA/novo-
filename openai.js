// Este arquivo contém a lógica para interagir com a API da OpenAI.

const axios = require('axios');

class OpenAIService {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.openai.com/v1';
    }

    async generateText(prompt) {
        try {
            const response = await axios.post(`${this.baseURL}/completions`, {
                model: 'text-davinci-003',
                prompt: prompt,
                max_tokens: 150
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.data.choices[0].text.trim();
        } catch (error) {
            console.error('Error generating text:', error);
            throw error;
        }
    }

    async generateImage(prompt) {
        try {
            const response = await axios.post(`${this.baseURL}/images/generations`, {
                prompt: prompt,
                n: 1,
                size: '1024x1024'
            }, {
                headers: {
                    'Authorization': `Bearer ${this.apiKey}`,
                    'Content-Type': 'application/json'
                }
            });
            return response.data.data[0].url;
        } catch (error) {
            console.error('Error generating image:', error);
            throw error;
        }
    }
}

module.exports = OpenAIService;