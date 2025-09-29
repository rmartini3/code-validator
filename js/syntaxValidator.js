/**
 * Simulates syntax validation for different languages.
 */
export default class SyntaxValidator {
    constructor(chatManager) {
        this.chatManager = chatManager;
    }

    /**
     * Main validation method that delegates to language-specific validators.
     * @param {string} code The code to validate.
     * @param {string} language The selected language.
     * @returns {boolean} True if syntax is considered valid, false otherwise.
     */
    validate(code, language) {
        switch (language) {
            case 'html':
                return this.validateHTML(code);
            case 'css':
                return this.validateCSS(code);
            case 'javascript':
                return this.validateJavaScript(code);
            default:
                this.chatManager.addMessage(`Linguagem '${language}' não suportada para validação.`, 'error');
                return false;
        }
    }

    // The following methods are simple simulations.
    // A real front-end validator might use a library like JSHint for JS,
    // or simply check for basic structural integrity.

    validateHTML(code) {
        const issues = [];
        if (code.includes('<script>') && !code.includes('</script>')) {
            issues.push('Tag <code>&lt;script&gt;</code> aberta mas não fechada. Isso pode quebrar a renderização da página.');
        }

        // Check for <a> tags with empty or missing href
        const emptyHrefRegex = /<a\s+(?![^>]*\bhref\s*=\s*['"][^'"]+['"])[^>]*>/gi;
        const emptyLinks = code.match(emptyHrefRegex);
        if (emptyLinks && emptyLinks.length > 0) {
            issues.push(`Encontrei <strong>${emptyLinks.length}</strong> link(s) <code>&lt;a&gt;</code> com atributo 'href' ausente ou vazio. Isso prejudica a acessibilidade e o SEO.`);
        }

        if (issues.length > 0) {
            const errorList = '<ul>' + issues.map(issue => `<li>${issue}</li>`).join('') + '</ul>';
            this.chatManager.adicionarMensagem(`❌ Erro de Sintaxe em HTML: Identifiquei problemas na estrutura do seu código:<br>${errorList}`, 'assistant-message error');
            return false;
        }
        this.chatManager.adicionarMensagem('✅ Análise de Sintaxe (HTML) concluída! Eu, o Assistente RPA, confirmo que a estrutura básica está correta.', 'assistant-message success');
        return true;
    }

    validateCSS(code) {
        const issues = [];

        // 1. Check for balanced braces
        if ((code.match(/{/g) || []).length !== (code.match(/}/g) || []).length) {
            issues.push('O número de chaves de abertura <code>{</code> não corresponde ao de fechamento <code>}</code>.');
        }

        // 2. Regex to find selectors that are likely malformed (e.g., contain '{' or are empty before a block)
        const malformedSelectorRegex = /(^|})\s*([^{}]*\{)/g;
        let match;
        while ((match = malformedSelectorRegex.exec(code)) !== null) {
            const selectorCandidate = match[2].replace('{', '').trim();
            if (selectorCandidate.includes('}') || selectorCandidate.includes('{')) {
                 issues.push(`Seletor malformado encontrado perto de: <code>${selectorCandidate.substring(0, 30)}...</code>`);
            }
        }

        // 3. Check for !important as a code quality warning
        const importantRegex = /!important/gi;
        const importantMatches = code.match(importantRegex);
        if (importantMatches && importantMatches.length > 0) {
            issues.push(`Uso de <strong>${importantMatches.length}</strong> <code>!important</code>(s) detectado. Evite usar <code>!important</code>, pois dificulta a manutenção e a depuração do CSS.`);
        }

        if (issues.length > 0) {
            const errorList = '<ul>' + issues.map(issue => `<li>${issue}</li>`).join('') + '</ul>';
            this.chatManager.adicionarMensagem(`❌ Erro de Sintaxe em CSS: Identifiquei problemas na estrutura do seu código:<br>${errorList}`, 'assistant-message error');
            return false;
        }

        this.chatManager.adicionarMensagem('✅ Análise de Sintaxe (CSS) concluída! A estrutura de seletores e regras parece correta.', 'assistant-message success');
        return true;
    }

    validateJavaScript(code) {
        // Use JSHint for detailed validation
        JSHINT(code);

        if (JSHINT.errors.length === 0) {
            this.chatManager.adicionarMensagem('✅ Análise de Sintaxe (JS) concluída! O código é sintaticamente válido e pode ser executado.', 'assistant-message success');
            return true;
        } else {
            let errorList = '<ul>';
            JSHINT.errors.forEach(err => {
                errorList += `<li>Linha ${err.line}, Col ${err.character}: ${err.reason}</li>`;
            });
            errorList += '</ul>';
            this.chatManager.adicionarMensagem(`❌ Erro Grave de Sintaxe: Identifiquei uma ou mais falhas que interrompem a execução. Detalhes abaixo:<br>${errorList}`, 'assistant-message error');
            return false;
        }
    }
}