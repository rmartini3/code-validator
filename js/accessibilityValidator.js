/**
 * Simulates accessibility (a11y) validation for HTML.
 */
export default class AccessibilityValidator {
    constructor(chatManager) {
        this.chatManager = chatManager;
    }

    /**
     * Simulates checking the HTML code for common accessibility issues.
     * @param {string} htmlCode The HTML code to validate.
     */
    validate(htmlCode) {
        const issues = [];

        // 1. Check for images without alt attributes. This regex looks for <img> tags that DO NOT contain an 'alt=' attribute.
        const imgRegex = /<img(?![^>]*\balt\s*=\s*['"])[^>]*>/gi;
        const missingAltTags = htmlCode.match(imgRegex);

        if (missingAltTags && missingAltTags.length > 0) {
            issues.push(`Encontrei <strong>${missingAltTags.length}</strong> tag(s) <code>&lt;img&gt;</code> sem o atributo 'alt', que é essencial para leitores de tela.`);
        }

        // 2. Simulate a reminder for color contrast check
        if (htmlCode.includes('color:') || htmlCode.includes('background-color:')) {
             issues.push("Lembre-se de verificar se o contraste entre as cores do texto e do fundo atende às diretrizes do WCAG (mínimo 4.5:1 para texto normal). Ferramentas online podem ajudar nisso.");
        }

        if (issues.length > 0) {
            const message = '<strong>Pontos de Atenção de Acessibilidade (A11y)</strong><ul>' + issues.map(issue => `<li>${issue}</li>`).join('') + '</ul>';
            this.chatManager.adicionarMensagem(message, 'assistant-message warning');
        } else {
            this.chatManager.adicionarMensagem('✅ Nenhuma problema básico de acessibilidade foi encontrado. Bom trabalho!', 'assistant-message success', 'Verificação de Acessibilidade (A11y)');
        }
    }
}