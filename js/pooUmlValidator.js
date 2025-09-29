// PooUmlValidator.js - Módulo responsável por validar a presença de princípios de POO...

import { chatManager } from './chat.js'; 

/**
 * Simulates POO/UML validation for JavaScript.
 */
export default class PooUmlValidator {
    constructor(chatManager) {
        // O construtor pode ser deixado vazio se não houver inicialização necessária.
    }

    /**
     * Valida o código para características de POO/UML com base na linguagem selecionada e envia o resultado.
     */
    validate(code, language) {
        chatManager.adicionarMensagem('<p class="info">🤖 Verificando Princípios POO/UML...</p>', 'assistant-message info');

        switch(language) {
            case 'javascript':
                this.validateJavaScriptOOP(code);
                break;
            default:
                const infoMessage = `<p class="info">ℹ️ Validação POO/UML não é aplicável diretamente para a linguagem <strong>${language.toUpperCase()}</strong>. Focado em JavaScript.</p>`;
                chatManager.adicionarMensagem(infoMessage, 'assistant-message info');
                break;
        }
    }

    /**
     * Valida a presença de características de POO em código JavaScript e envia o resultado.
     */
    validateJavaScriptOOP(code) {
        const hasClasses = /\bclass\s+\w+/.test(code);
        const hasObjects = /const\s+\w+\s*=\s*\{|let\s+\w+\s*=\s*\{|var\s+\w+\s*=\s*\{/.test(code);
        const hasInheritance = /\bclass\s+\w+\s+extends\s+\w+/.test(code);
        const hasEncapsulation = /class\s+\w+\s*\{[\s\S]*?#\w+[\s\S]*?\}/.test(code); // Basic check for private fields
        
        // Gerar e Enviar o resultado formatado
        const resultHtml = this.generateOOPResult(hasClasses, hasObjects, hasInheritance, hasEncapsulation);
        // O chatManager já adiciona a classe "assistant-message"
        chatManager.adicionarMensagem(resultHtml, 'assistant-message'); 
    }

    /**
     * Gera uma string HTML formatada com base nas características de POO detectadas.
     * @returns {string} Retorna o HTML do resultado (para ser usado pelo chatManager).
     */
    generateOOPResult(hasClasses, hasObjects, hasInheritance, hasEncapsulation) {
        const detectedFeatures = [];
        if (hasClasses) detectedFeatures.push('Uso de Classes');
        if (hasObjects) detectedFeatures.push('Declaração de Objetos Literais');
        if (hasInheritance) detectedFeatures.push('Uso de Herança (extends)');
        if (hasEncapsulation) detectedFeatures.push('Potencial Encapsulamento (campos privados)');
        
        if (detectedFeatures.length > 0) {
            let oopDetails = '<div class="oop-valid">';
            oopDetails += '<p class="success">✅ Características de POO detectadas:</p><ul>';
            detectedFeatures.forEach(feature => {
                oopDetails += `<li><i class="fas fa-check-circle"></i> ${feature}</li>`;
            });
            oopDetails += '</ul><p class="info">Boas práticas de organização de código!</p></div>';
            return oopDetails;
        } else {
            return `<div class="oop-invalid"><p class="warning">
                        ⚠️ Poucas ou nenhuma característica de POO detectada. 
                        Considere usar classes, objetos, herança ou encapsulamento para organizar seu código JavaScript.
                    </p></div>`;
        }
    }
}