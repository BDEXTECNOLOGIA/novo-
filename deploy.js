// Este script é usado para implantar o projeto em um ambiente de produção.
// Adicione a lógica de implantação necessária abaixo.

const { exec } = require('child_process');

const deploy = () => {
    console.log('Iniciando o processo de implantação...');

    exec('npm run build', (error, stdout, stderr) => {
        if (error) {
            console.error(`Erro durante a construção: ${error.message}`);
            return;
        }
        if (stderr) {
            console.error(`Erro: ${stderr}`);
            return;
        }
        console.log(`Saída: ${stdout}`);
        
        // Adicione aqui a lógica para transferir os arquivos para o servidor
        console.log('Implantação concluída com sucesso!');
    });
};

deploy();