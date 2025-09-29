const heuristics = {
    html: /<\!DOCTYPE html>|<html\s*.*>|<\w+\s+.*>|<\/\w+>/i,
    css: /([#.]?\w+\s*\{[\s\S]*?\})|@media|@keyframes/i,
    javascript: /function\s*\w*\(|const\s|let\s|var\s|import\s|export\s|=>|console\.log/i
};

const unsupportedHeuristics = {
    Java: /public\s+class\s+\w+|System\.out\.println/i,
    Python: /def\s+\w+\(.*\):|print\(.*\)/i,
    Ruby: /def\s+\w+|puts\s+/i,
    'C#': /namespace\s+\w+|Console\.WriteLine/i,
    'C/C++': /#include\s*<.*>|int\s+main\s*\(.*\)/i,
};

export function detectLanguage(code) {
    if (!code || code.trim() === '') {
        return { primary: null, secondary: [], unsupported: null };
    }

    for (const lang in unsupportedHeuristics) {
        if (unsupportedHeuristics[lang].test(code)) {
            return { primary: null, secondary: [], unsupported: lang };
        }
    }

    const detected = [];
    if (heuristics.html.test(code)) detected.push('html');
    if (heuristics.css.test(code)) detected.push('css');
    if (heuristics.javascript.test(code)) detected.push('javascript');

    if (detected.length === 0) {
        return { primary: null, secondary: [], unsupported: 'desconhecida' };
    }

    let primary = null;
    if (detected.includes('html')) {
        const jsKeywords = (code.match(/class\s|import\s|const\s|let\s|function\s/g) || []).length;
        if (detected.includes('javascript') && jsKeywords > 10 && !code.trim().startsWith('<')) {
            primary = 'javascript';
        } else {
            primary = 'html';
        }
    } else if (detected.includes('javascript')) {
        primary = 'javascript';
    } else if (detected.includes('css')) {
        primary = 'css';
    }

    const secondary = detected.filter(lang => lang !== primary);

    return { primary, secondary, unsupported: null };
}