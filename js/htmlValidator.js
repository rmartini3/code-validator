export function validateHtml(code, settings) {
    const issues = [];
    const lines = code.split('\n');

    if (settings.checkAccessibility) {
        lines.forEach((line, index) => {
            // Verifica se a linha contém uma tag <img>
            if (/<img/i.test(line)) {
                // Verifica se a tag <img> não possui um atributo alt
                if (!/alt\s*=/i.test(line)) {
                    issues.push({
                        line: index + 1,
                        reason: 'Acessibilidade: A tag <img> não possui um atributo "alt". Forneça um texto alternativo para leitores de tela.',
                        type: 'warning'
                    });
                }
            }
        });
    }

    return issues;
}