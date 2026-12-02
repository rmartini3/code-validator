/**
 * Valida o código CSS com base nas configurações fornecidas.
 * @param {string} code - O código CSS a ser validado.
 * @param {object} settings - O objeto de configurações da aplicação.
 * @returns {Array} - Um array de objetos de problema.
 */
;(function (global) {
function validateCss(code, settings) {
    const issues = [];
    const lines = code.split('\n');

    if (settings.checkIndentation) {
        const indentationStyles = lines.map(line => {
            const indentation = line.match(/^[ \t]+/)?.[0] || '';
            const hasTabs = indentation.includes('\t');
            const hasSpaces = indentation.includes(' ');
            if (hasTabs && hasSpaces) return 'mixed';
            if (hasTabs) return 'tabs';
            if (hasSpaces) return 'spaces';
            return null;
        });
        const firstStyle = indentationStyles.find(Boolean);
        const inconsistentIndex = indentationStyles.findIndex(style =>
            style && (style === 'mixed' || style !== firstStyle)
        );

        if (inconsistentIndex !== -1) {
            issues.push({
                line: inconsistentIndex + 1,
                reason: 'Indentação: O código contém uma mistura de tabs e espaços, o que pode levar a uma formatação inconsistente.',
                type: 'warning'
            });
        }
    }

    const openingDelimiters = [];
    let quote = null;
    let quoteStart = -1;
    let inComment = false;

    for (let index = 0; index < code.length; index += 1) {
        const character = code[index];
        const nextCharacter = code[index + 1];

        if (inComment) {
            if (character === '*' && nextCharacter === '/') {
                inComment = false;
                index += 1;
            }
            continue;
        }

        if (quote) {
            if (character === '\\') {
                index += 1;
            } else if (character === quote) {
                quote = null;
            }
            continue;
        }

        if (character === '/' && nextCharacter === '*') {
            inComment = true;
            index += 1;
            continue;
        }
        if (character === '"' || character === "'") {
            quote = character;
            quoteStart = index;
            continue;
        }
        if ('{(['.includes(character)) {
            openingDelimiters.push({ character, index });
            continue;
        }
        if ('})]'.includes(character)) {
            const matchingOpening = { '}': '{', ')': '(', ']': '[' }[character];
            const opening = openingDelimiters[openingDelimiters.length - 1];
            if (opening?.character === matchingOpening) {
                openingDelimiters.pop();
            } else {
                const before = code.slice(0, index);
                issues.push({
                    line: before.split('\n').length,
                    character: index - before.lastIndexOf('\n'),
                    reason: `Sintaxe CSS: o delimitador "${character}" não possui abertura correspondente.`,
                    type: 'error'
                });
            }
        }
    }

    const unmatchedOpening = openingDelimiters[openingDelimiters.length - 1];
    if (unmatchedOpening) {
        const before = code.slice(0, unmatchedOpening.index);
        issues.push({
            line: before.split('\n').length,
            character: unmatchedOpening.index - before.lastIndexOf('\n'),
            reason: `Sintaxe CSS: o delimitador "${unmatchedOpening.character}" não foi fechado.`,
            type: 'error'
        });
    }
    if (quote) {
        const before = code.slice(0, quoteStart);
        issues.push({
            line: before.split('\n').length,
            character: quoteStart - before.lastIndexOf('\n'),
            reason: 'Sintaxe CSS: a string não foi fechada.',
            type: 'error'
        });
    }
    if (inComment) {
        const commentStart = code.lastIndexOf('/*');
        const before = code.slice(0, commentStart);
        issues.push({
            line: before.split('\n').length,
            character: commentStart - before.lastIndexOf('\n'),
            reason: 'Sintaxe CSS: o comentário não foi fechado.',
            type: 'error'
        });
    }

    return issues;
}

global.CodeValidator = global.CodeValidator || {};
global.CodeValidator.validateCss = validateCss;
})(globalThis);