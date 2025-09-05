// Este script é usado para criar backups dos dados do projeto.
// Implementação básica de backup

const fs = require('fs');
const path = require('path');

// Função para criar um backup dos dados
function createBackup() {
    const sourceDir = path.join(__dirname, '../src');
    const backupDir = path.join(__dirname, '../backup');

    // Verifica se o diretório de backup existe, se não, cria
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir);
    }

    // Copia os arquivos do diretório fonte para o diretório de backup
    fs.readdir(sourceDir, (err, files) => {
        if (err) {
            console.error('Erro ao ler o diretório:', err);
            return;
        }

        files.forEach(file => {
            const srcFile = path.join(sourceDir, file);
            const destFile = path.join(backupDir, file);

            fs.copyFile(srcFile, destFile, (err) => {
                if (err) {
                    console.error(`Erro ao copiar o arquivo ${file}:`, err);
                } else {
                    console.log(`Backup do arquivo ${file} criado com sucesso.`);
                }
            });
        });
    });
}

// Executa a função de backup
createBackup();