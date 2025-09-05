// codeInterpreter.js
import dotenv from 'dotenv';
dotenv.config();

import { OpenAI } from 'openai';
import fs from 'fs';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Executa código Python (ou análise de planilha/arquivo) via Code Interpreter (Assistants API)
 * Exemplo de uso: await rodarCodeInterpreter("Gere um gráfico dos meus dados.", ["./meus_dados.csv"])
 */
export async function rodarCodeInterpreter(prompt, arquivos = []) {
  // Sobe arquivos (se houver)
  let file_ids = [];
  for (const arq of arquivos) {
    const upload = await openai.files.create({ file: fs.createReadStream(arq), purpose: 'assistants' });
    file_ids.push(upload.id);
  }

  // Cria thread temporário (pode ser reusado se quiser memória longa)
  const thread = await openai.beta.threads.create();

  // Adiciona mensagem
  await openai.beta.threads.messages.create(thread.id, {
    role: "user",
    content: prompt,
    attachments: file_ids.map(id => ({ file_id: id }))
  });

  // Executa com Code Interpreter ativo (lembre de usar um assistant com essa tool habilitada!)
  const run = await openai.beta.threads.runs.create(thread.id, {
    assistant_id: process.env.OPENAI_ASSISTANT_ID, // Use o Assistant ID que tem Code Interpreter ativo
  });

  // Aguarda finalizar
  let status = run.status;
  let runId = run.id;
  let output;
  let tentativas = 0;
  while (status !== 'completed' && tentativas < 30) {
    await new Promise(r => setTimeout(r, 2000));
    const res = await openai.beta.threads.runs.retrieve(thread.id, runId);
    status = res.status;
    if (status === 'completed') {
      output = res;
      break;
    }
    tentativas++;
  }
  if (!output) throw new Error('Code Interpreter não respondeu em tempo hábil!');
  // Busca a resposta do assistant no thread
  const messages = await openai.beta.threads.messages.list(thread.id);
  const resposta = messages.data.find(m => m.role === 'assistant');
  return resposta.content.map(c => c.text?.value || '').join('\n');
}

export default CodeInterpreterPlugin;
