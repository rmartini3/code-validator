// js/language-detector.js - Módulo com a lógica para detecção de linguagem de programação.

/**
 * Detecta a(s) linguagem(ns) em um trecho de código usando um sistema de pontuação.
 * Retorna um objeto com:
 *   - primary: linguagem principal (javascript, html, css)
 *   - secondary: array de linguagens adicionais detectadas
 *   - unsupported: array de linguagens não suportadas detectadas
 * @param {string} code - O código a ser analisado.
 * @returns {{primary: string|null, secondary: string[], unsupported: string[]}}
 */
export function detectLanguages(code) {
    const trimmedCode = code.trim();
    const result = {
        primary: null,
        secondary: [],
        unsupported: []
    };

    if (trimmedCode.length < 10) return result;

    const scores = { html: 0, css: 0, javascript: 0 };

    // --- Verificação de Linguagens Não Suportadas ---
    const unsupportedPatterns = {
        'XML': /<\?xml/,
        'JSON': (code) => code.startsWith('{') && code.endsWith('}') && /"[\w\s]+":/.test(code),
        'Java': /\b(public\s+(class|static|void)|import\s+java\.|System\.out\.println)\b/,
        'Python': /\b(def|class|import|from|self|print)\b/,
        'C#': /\b(namespace|using\s+System|public\s+(class|void|static)|Console\.WriteLine)\b/,
        'C/C++': /#include\s*<[a-zA-Z.]+>|std::cout|printf\(|scanf\(/,
        'Ruby': /\b(def|end|class|module|puts|require)\b/,
        'Angular': /@Component|@Injectable|<app-[\w-]+/,
        'Node.js': /\b(require\(|module\.exports|process\.env|__dirname)\b/
    };

    for (const [lang, pattern] of Object.entries(unsupportedPatterns)) {
        const isMatch = typeof pattern === 'function' ? pattern(trimmedCode) : pattern.test(trimmedCode);
        if (isMatch) {
            result.unsupported.push(lang);
            scores.html = scores.css = scores.javascript = 0;
            break;
        }
    }

    // Continua com a pontuação apenas se nenhuma linguagem não suportada foi detectada
    if (result.unsupported.length === 0) {
        // --- Regras de Pontuação para Linguagens Suportadas ---
        // HTML
        if (/<[a-z][\s\S]*?=.+?>/i.test(trimmedCode)) scores.html += 10;
        if (/<\/[a-z]+>/i.test(trimmedCode)) scores.html += 10;
        if (/<!DOCTYPE html>/i.test(trimmedCode)) scores.html += 30;
        if (/<(html|head|body|main|footer|header|nav|article|section)\b/i.test(trimmedCode)) scores.html += 20;

        // CSS
        if (/^\s*([.#][\w-]+|\[.+?\])/m.test(trimmedCode)) scores.css += 20;
        if ((trimmedCode.match(/\{[\s\S]*?:[\s\S]*?\}/g) || []).length > 1) scores.css += 15;
        if (/@(media|keyframes|import)\b/i.test(trimmedCode)) scores.css += 25;

        // JavaScript
        if (/\b(function|const|let|var|class|import|export)\b/.test(trimmedCode)) scores.javascript += 15;
        if (/\b(if|for|while|switch|async|await|return)\b/.test(trimmedCode)) scores.javascript += 10;
        if (/\=\>/.test(trimmedCode)) scores.javascript += 10;
        if (/\b(document\.getElementById|addEventListener|console\.log)\b/.test(trimmedCode)) scores.javascript += 20;
    }

    // --- Determina a Linguagem Primária ---
    let maxScore = 0;
    for (const [lang, score] of Object.entries(scores)) {
        if (score > maxScore) {
            maxScore = score;
            result.primary = lang;
        }
    }

    // Se HTML for primário, verifica linguagens embutidas
    if (result.primary === 'html') {
        if (/<script[\s\S]*?>[\s\S]*?<\/script>/i.test(trimmedCode)) result.secondary.push('javascript');
        if (/<style[\s\S]*?>[\s\S]*?<\/style>/i.test(trimmedCode)) result.secondary.push('css');
    }

    // Fallback se nenhuma pontuação for significativa
    if (maxScore < 10) {
        result.primary = 'desconhecida';
    }

    return result;
}