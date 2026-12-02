const htmlRootPattern = /<!doctype\s+html\b|<html\b/i;
const htmlTagPattern = /<\/?[a-z][\w:-]*(?:\s|\/?>)/i;
const htmlStartPattern = /^\s*(?:<!doctype\s+html\b|<\/?[a-z][\w:-]*(?:\s|\/?>))/i;
const htmlLanguageBlockPattern = /<(?:script|style)\b/i;
const htmlStyleBlockPattern = /<style\b/i;

const javascriptPatterns = [
    /\b(?:const|let|var)\s+(?:[$A-Z_a-z][\w$]*|\{[^}\n]*\}|\[[^\]\n]*\])\s*(?:=|,|;)/,
    /\bfunction(?:\s+[$\w]+)?\s*\(/,
    /\bclass\s+[$A-Z_a-z][\w$]*(?:\s+extends\s+[$\w.]+)?\s*\{/,
    /=>/,
    /(?:^|[;\n])\s*(?:import|export)\s+(?:[\w*{]|["'])/m,
    /\b(?:if|for|while|switch|catch)\s*\(/,
    /\b(?:try|else|finally)\s*\{/,
    /\b(?:return|throw|new|await)\s+(?:[$\w{]|['"`])/,
    /\basync\s+function\b/,
    /(?:^|[;\n])\s*(?:this\.)?[$A-Z_a-z][\w$.]*\s*=(?!=|>)/m,
    /\b(?:document|window|console|globalThis|navigator|process|Math|JSON|Promise|FormData|Array|Object)\s*\./,
    /\.(?:addEventListener|querySelector|querySelectorAll|preventDefault|createElement|writeText)\s*\(/,
    /(?:===|!==|\+\+|\b[\w$]+\s*--|&&|\|\|)/,
];

const cssAtRulePattern = /@(?:charset|container|font-face|import|keyframes|layer|media|namespace|page|supports)\b/i;
const cssRulePattern = /(?:^|[}\n])\s*(?:[.#][\w-]+|:{1,2}[\w-]+(?:\([^)]*\))?|[a-z][\w-]*|\*)(?:(?:[.#][\w-]+)|(?::{1,2}[\w-]+(?:\([^)]*\))?)|(?:\[[^\]]+\]))*\s*\{[^{}]*\}/i;

const unsupportedHeuristics = {
    Java: /\bpublic\s+class\s+\w+|System\.out\.println/i,
    Python: /\bdef\s+\w+\s*\([^)]*\)\s*:|(?:^|\s)print\s*\(/im,
    Ruby: /\bdef\s+\w+|(?:^|\s)puts\s+/im,
    'C#': /\bnamespace\s+\w+|Console\.WriteLine/i,
    'C/C++': /#include\s*<.*>|\bint\s+main\s*\(/i,
};

function maskCommentsAndStrings(code) {
    return code.replace(
        /<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|(^|\s)\/\/[^\r\n]*/gm,
        segment => segment.replace(/[^\r\n]/g, ' ')
    );
}

export function detectLanguage(code) {
    if (!code || code.trim() === '') {
        return { primary: null, secondary: [], unsupported: null };
    }

    const source = maskCommentsAndStrings(code);
    const hasHtml = htmlTagPattern.test(source);
    const hasHtmlRoot = htmlRootPattern.test(source);
    const startsWithHtml = htmlStartPattern.test(source);
    const hasEmbeddedLanguageBlock = htmlLanguageBlockPattern.test(source);
    const hasJavaScript = javascriptPatterns.some(pattern => pattern.test(source));
    const hasCssAtRule = cssAtRulePattern.test(source);
    const hasCssRule = cssRulePattern.test(source);
    const hasCss = hasCssAtRule || htmlStyleBlockPattern.test(source) || (hasCssRule && !hasJavaScript);
    const unsupportedLanguage = Object.keys(unsupportedHeuristics).find(language =>
        unsupportedHeuristics[language].test(source)
    );

    const detected = [];
    if (hasHtml) detected.push('html');
    if (hasCss && (!hasHtml || htmlStyleBlockPattern.test(source))) detected.push('css');
    if (hasJavaScript && (!hasHtml || /<script\b/i.test(source))) detected.push('javascript');

    let primary = null;
    let unsupported = null;

    if (hasHtmlRoot || startsWithHtml || (hasHtml && hasEmbeddedLanguageBlock)) {
        primary = 'html';
    } else if (unsupportedLanguage) {
        unsupported = unsupportedLanguage;
    } else if (hasJavaScript) {
        primary = 'javascript';
    } else if (hasCss) {
        primary = 'css';
    } else if (hasHtml) {
        primary = 'html';
    } else {
        if (!unsupported && /(?:^|[;\n])\s*[$A-Z_a-z][\w$]*\s*\(/m.test(source)) {
            primary = 'javascript';
            detected.push('javascript');
        } else if (!unsupported) {
            unsupported = 'desconhecida';
        }
    }

    const secondary = detected.filter(language => language !== primary);
    return { primary, secondary, unsupported };
}
