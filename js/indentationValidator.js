// IndentationValidator.js - Módulo responsável por verificar a consistência da indentação...

import { chatManager } from './chat.js'; 

/**
 * Simulates indentation validation.
 */
export default class IndentationValidator {
    constructor(chatManager) {
        // O construtor pode ser deixado vazio se não houver inicialização necessária.
    }

    /**
     * Inicia o processo de validação de indentação e envia o resultado para o chat.
     */
    validate(code) {
        chatManager.adicionarMensagem('<p class="info">🤖 Verificando Consistência de Indentação...</p>', 'assistant-message info');
        this.validateGeneralIndentation(code);
    }

    /**
     * Realiza uma validação geral da consistência da indentação (espaços vs. tabs) e envia o resultado.
     */
    validateGeneralIndentation(code) {
        const lines = code.split('\n');
        let spaces = 0;
        let tabs = 0;

        for (const line of lines) {
            if (!line.trim()) continue;

            if (line.startsWith(' ')) spaces++;
            if (line.startsWith('\t')) tabs++;
        }

        let resultHtml;
        if (spaces > 0 && tabs > 0) {
            resultHtml = '<p class="error">❌ Indentação inconsistente: Mistura de espaços e tabs detectada. Por favor, use apenas um tipo.</p>';
            chatManager.adicionarMensagem(resultHtml, 'assistant-message error');
        } else if (spaces > 0 || tabs > 0) {
            const indentType = spaces > 0 ? 'espaços' : 'tabs';
            resultHtml = `<p class="success">✅ Indentação consistente: Usando <strong>${indentType}</strong>. (Padrão de boas práticas).</p>`;
            chatManager.adicionarMensagem(resultHtml, 'assistant-message success');
        } else {
            resultHtml = '<p class="info">ℹ️ Nenhuma indentação explícita detectada (ou código limpo). Considerado consistente.</p>';
            chatManager.adicionarMensagem(resultHtml, 'assistant-message info');
        }
    }
}