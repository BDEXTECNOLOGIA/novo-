/* INÍCIO DO ARQUIVO audio.js (VERSÃO DEFINITIVA) */

import dotenv from 'dotenv';
dotenv.config();
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import ffmpeg from 'fluent-ffmpeg';
import FormData from 'form-data';

const pastaAudios = path.resolve('./audios');
if (!fs.existsSync(pastaAudios)) fs.mkdirSync(pastaAudios);

export async function gerarAudioDaResposta(texto, voz = 'shimmer') {
    const caminhoSaida = path.join(pastaAudios, `resposta_${Date.now()}.mp3`);
    const resposta = await axios.post('https://api.openai.com/v1/audio/speech',
        { model: 'tts-1', input: texto, voice: voz },
        { headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` }, responseType: 'arraybuffer' }
    );
    fs.writeFileSync(caminhoSaida, resposta.data);
    return caminhoSaida;
}

export async function transcreverAudio(message, client) {
    const tempOgg = path.join(pastaAudios, `temp_${Date.now()}.ogg`);
    const tempMp3 = path.join(pastaAudios, `temp_${Date.now()}.mp3`);
    try {
        const buffer = await client.decryptFile(message);
        fs.writeFileSync(tempOgg, buffer);

        await new Promise((resolve, reject) => {
            ffmpeg(tempOgg).toFormat('mp3').on('end', resolve).on('error', reject).save(tempMp3);
        });

        const formData = new FormData();
        formData.append('file', fs.createReadStream(tempMp3));
        formData.append('model', 'whisper-1');
        formData.append('language', 'pt');

        const { data } = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
            headers: { ...formData.getHeaders(), 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` }
        });
        return data.text.trim();
    } catch (err) {
        console.error('Erro ao transcrever áudio:', err.response?.data || err.message);
        return '';
    } finally {
        if (fs.existsSync(tempOgg)) fs.unlinkSync(tempOgg);
        if (fs.existsSync(tempMp3)) fs.unlinkSync(tempMp3);
    }
}
export default AudioPlugin;

export default AudioPlugin;
