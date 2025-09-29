// LanguageTips.js - Módulo responsável por fornecer dicas e exemplos de código para diferentes linguagens.

/**
 * Classe que carrega e gerencia dicas e exemplos de código para HTML, CSS e JavaScript a partir de fontes de dados externas (JSON).
 */
export class LanguageTips {
    constructor(tipsPath, examplesPath) {
        this.tipsPath = tipsPath;
        this.examplesPath = examplesPath;

        /**
         * @type {Object.<string, string[]> | null}
         */
        this.tips = null;

        /**
         * @type {Object.<string, Array<{title: string, explanation: string, code: string}>> | null}
         */
        this.examples = null;
    }

    /**
     * Carrega os dados de dicas e exemplos dos arquivos JSON.
     * Deve ser chamado antes de usar os outros métodos.
     */
    async loadData() {
        try {
            const [tipsResponse, examplesResponse] = await Promise.all([
                fetch(this.tipsPath),
                fetch(this.examplesPath)
            ]);
            this.tips = await tipsResponse.json();
            this.examples = await examplesResponse.json();
            console.log('Dados de dicas e exemplos carregados com sucesso.');
        } catch (error) {
            console.error('Falha ao carregar dados de dicas/exemplos:', error);
            // Define um fallback em caso de erro para a aplicação não quebrar
            this.tips = { html: ['Erro ao carregar dicas.'] };
            this.examples = { html: [{ title: 'Erro', explanation: 'Não foi possível carregar os exemplos.', code: '' }] };
        }
    }

    /**
     * Retorna um objeto de exemplo de código para a linguagem especificada.
     * Se a linguagem não tiver um exemplo direto, retorna um exemplo HTML como fallback.
     * @param {string} language - O código da linguagem (ex: 'html', 'css', 'javascript').
     * @returns {Array<{title: string, explanation: string, code: string}>} Um array de objetos de exemplo.
     */
    getExamples(language) {
        if (!this.examples) {
            return [{ title: 'Carregando...', explanation: 'Aguarde...', code: '' }];
        }
        // Retorna o exemplo específico da linguagem ou o exemplo HTML como fallback.
        return this.examples[language] || [];
    }

    /**
     * Retorna uma dica aleatória para a linguagem especificada.
     * Se a linguagem não tiver dicas diretas, retorna uma dica HTML como fallback.
     * @param {string} language - O código da linguagem (ex: 'html', 'css', 'javascript').
     * @returns {string} Uma string contendo uma dica aleatória.
     */
    getRandomTip(language) {
        if (!this.tips) {
            return 'Carregando dicas...';
        }
        // Seleciona o array de dicas da linguagem específica ou usa as dicas HTML como fallback.
        const selectedTips = this.tips[language] || this.tips['html'];
        // Gera um índice aleatório dentro do comprimento do array de dicas.
        const randomIndex = Math.floor(Math.random() * selectedTips.length);
        // Retorna a dica no índice aleatório.
        return selectedTips[randomIndex];
    }
}