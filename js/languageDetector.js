/**
 * @file js/languageDetector.js
 * @description Módulo responsável por detectar a linguagem de um bloco de código.
 * Utiliza um sistema de heurísticas (expressões regulares) para identificar
 * HTML, CSS, JavaScript e algumas linguagens não suportadas.
 */

// Objeto que armazena as expressões regulares (heurísticas) para detectar linguagens suportadas.
const heuristics = {
    // HTML: Procura por tags comuns de HTML, como <!DOCTYPE>, <html>, ou qualquer tag com atributos ou de fechamento.
    html: /<\!DOCTYPE html>|<html\s*.*>|<\w+\s+.*>|<\/\w+>/i,
    // CSS: Procura por seletores CSS (ex: .classe { ... }), regras @media ou @keyframes.
    css: /([#.]?\w+\s*\{[\s\S]*?\})|@media|@keyframes/i,
    // JavaScript: Procura por palavras-chave e padrões comuns de JS, como declarações de função, variáveis (const, let, var) ou console.log.
    javascript: /function\s*\w*\s*\(.*\)\s*\{|const\s+\w+\s*=|let\s+\w+\s*=|var\s+\w+\s*=|console\.log/i
};

// Objeto que armazena padrões para identificar linguagens não suportadas.
// Isso ajuda a fornecer um feedback mais útil ao usuário e evita falsos positivos
// (ex: `print()` do Python sendo confundido com uma função JS).
const unsupportedHeuristics = {
    Java: /public\s+class\s+\w+|System\.out\.println/i,
    Python: /def\s+\w+\(.*\):|print\(.*\)/i,
    Ruby: /def\s+\w+|puts\s+/i,
    'C#': /namespace\s+\w+|Console\.WriteLine/i,
    'C/C++': /#include\s*<.*>|int\s+main\s*\(.*\)/i,
};

/**
 * @function detectLanguage
 * Analisa o código para detectar a linguagem principal, secundárias e não suportadas.
 * @param {string} code - O código a ser analisado.
 * @returns {{primary: string|null, secondary: string[], unsupported: string|null}}
 */
export function detectLanguage(code) {
    // Se o código estiver vazio ou contiver apenas espaços, não há o que detectar.
    if (!code || code.trim() === '') {
        return { primary: null, secondary: [], unsupported: null };
    }

    // --- Passo 1: Verificar linguagens não suportadas primeiro ---
    // Isso é importante para evitar que uma sintaxe de outra linguagem (ex: Python)
    // seja incorretamente identificada como JavaScript.
    for (const lang in unsupportedHeuristics) {
        if (unsupportedHeuristics[lang].test(code)) {
            return { primary: null, secondary: [], unsupported: lang };
        }
    }

    // --- Passo 2: Verificar linguagens suportadas ---
    // Cria um array `detected` para armazenar todas as linguagens suportadas encontradas.
    const detected = [];
    if (heuristics.html.test(code)) detected.push('html');
    if (heuristics.css.test(code)) detected.push('css');
    if (heuristics.javascript.test(code)) detected.push('javascript');

    // Se nenhuma linguagem suportada for encontrada, retorna 'desconhecida'.
    if (detected.length === 0) {
        return { primary: null, secondary: [], unsupported: 'desconhecida' };
    }

    // --- Passo 3: Definir a linguagem primária e as secundárias ---
    // A lógica de prioridade é crucial aqui para lidar com código misto (ex: HTML com CSS e JS).
    let primary = null;
    if (detected.includes('html')) {
        // Caso especial: se o código contém muitas palavras-chave de JS e não começa com uma tag,
        // é provável que seja um arquivo JS com HTML embutido (template literals), então priorizamos JS.
        const jsKeywords = (code.match(/class\s|import\s|const\s|let\s|function\s/g) || []).length;
        if (detected.includes('javascript') && jsKeywords > 10 && !code.trim().startsWith('<')) {
            primary = 'javascript';
        } else {
            // Caso contrário, HTML é a linguagem primária.
            primary = 'html';
        }
    } else if (detected.includes('javascript')) {
        // Se não houver HTML, mas houver JS, JS é a primária.
        primary = 'javascript';
    } else if (detected.includes('css')) {
        // Se houver apenas CSS, CSS é a primária.
        primary = 'css';
    }

    // As linguagens secundárias são todas as outras linguagens detectadas que não são a primária.
    const secondary = detected.filter(lang => lang !== primary);

    // Retorna o objeto final com os resultados da detecção.
    return { primary, secondary, unsupported: null };
}