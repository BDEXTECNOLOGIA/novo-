const API_URL = "https://api.example.com";
const TIMEOUT = 5000;
const MAX_RETRIES = 3;

const ERROR_MESSAGES = {
    NETWORK_ERROR: "Erro de rede. Tente novamente mais tarde.",
    INVALID_INPUT: "Entrada inválida. Verifique os dados fornecidos.",
    NOT_FOUND: "Recurso não encontrado.",
};

const SUCCESS_MESSAGES = {
    DATA_SAVED: "Dados salvos com sucesso.",
    OPERATION_COMPLETED: "Operação concluída com sucesso.",
};

module.exports = {
    API_URL,
    TIMEOUT,
    MAX_RETRIES,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
};