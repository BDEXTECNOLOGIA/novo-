/* INÍCIO DO ARQUIVO pdf.js (CORRIGIDO) */

import fs from 'fs';
import path from 'path';
import {
    PDFDocument,
    rgb,
    StandardFonts
} from 'pdf-lib';

const pastaPDF = path.resolve('./PDF/gerados');
if (!fs.existsSync(pastaPDF)) fs.mkdirSync(pastaPDF, {
    recursive: true
});

function limpaTextoPDF(texto) {
    if (!texto) return '';
    return texto.replace(/[^\x00-\xFF]/g, ""); // Remove caracteres não-ASCII (emojis)
}

// Função para gerar e enviar o PDF (agora recebe o histórico)
export async function gerarEEnviarPDFConversas(numeroCliente, client, historico, nomeUsuario) {
    const nomeArquivo = `conversa_${numeroCliente}_${Date.now()}.pdf`;
    const caminhoFinal = path.join(pastaPDF, nomeArquivo);

    try {
        const doc = await PDFDocument.create();
        let pagina = doc.addPage();
        const {
            width,
            height
        } = pagina.getSize();
        const fonte = await doc.embedFont(StandardFonts.Helvetica);
        const fonteBold = await doc.embedFont(StandardFonts.HelveticaBold);

        let y = height - 50;

        // Título
        pagina.drawText('Histórico da Conversa', {
            x: 50,
            y,
            font: fonteBold,
            size: 18
        });
        y -= 30;
        pagina.drawText(`Usuário: ${limpaTextoPDF(nomeUsuario)}`, {
            x: 50,
            y,
            font: fonte,
            size: 10,
            color: rgb(0.5, 0.5, 0.5)
        });
        y -= 15;
        pagina.drawText(`Data de Geração: ${new Date().toLocaleString('pt-BR')}`, {
            x: 50,
            y,
            font: fonte,
            size: 10,
            color: rgb(0.5, 0.5, 0.5)
        });
        y -= 30;

        // Conteúdo da conversa
        for (const msg of historico) {
            const remetente = msg.role === 'user' ? nomeUsuario : 'Ster';
            const texto = msg.content || '[Mensagem vazia]';
            const textoLimpo = limpaTextoPDF(texto);

            // Adiciona nova página se não houver espaço
            if (y < 80) {
                pagina = doc.addPage();
                y = height - 50;
            }

            // Desenha o nome do remetente
            pagina.drawText(`${remetente}:`, {
                x: 50,
                y,
                font: fonteBold,
                size: 11
            });
            y -= 18;

            // Desenha o texto da mensagem com quebra de linha manual
            const linhas = textoLimpo.split('\n');
            for (const linha of linhas) {
                pagina.drawText(linha, {
                    x: 60,
                    y,
                    font: fonte,
                    size: 11,
                    color: rgb(0.2, 0.2, 0.2)
                });
                y -= 16;
                if (y < 60) {
                    pagina = doc.addPage();
                    y = height - 50;
                }
            }
            y -= 10; // Espaço extra entre mensagens
        }

        const pdfBytes = await doc.save();
        fs.writeFileSync(caminhoFinal, pdfBytes);

        await client.sendFile(numeroCliente, caminhoFinal, nomeArquivo, '✅ Aqui está o PDF com o histórico da nossa conversa.');
        fs.unlinkSync(caminhoFinal); // Apaga o arquivo após o envio

    } catch (e) {
        console.error("Erro ao gerar PDF:", e);
        await client.sendText(numeroCliente, "Desculpe, tive um problema ao gerar o PDF.");
    }
}
export default PDFPlugin;

export default PDFPlugin;
