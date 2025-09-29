// js/validators/cssValidator.js

/**
 * Valida o código CSS com base nas configurações fornecidas.
 * @param {string} code - O código CSS a ser validado.
 * @param {object} settings - O objeto de configurações da aplicação.
 * @returns {Array} - Um array de objetos de problema.
 */
export function validateCss(code, settings) {
    const issues = [];
    const lines = code.split('\n');

    if (settings.checkIndentation) {
        const hasTabs = lines.some(line => line.startsWith('\t'));
        const hasSpaces = lines.some(line => line.startsWith(' '));

        if (hasTabs && hasSpaces) {
            issues.push({
                line: 1, // Reporta no início, pois é um problema geral
                reason: 'Indentação: O código contém uma mistura de tabs e espaços, o que pode levar a uma formatação inconsistente.',
                type: 'warning'
            });
        }
    }

    // Outras validações de CSS podem ser adicionadas aqui.

    return issues;
}