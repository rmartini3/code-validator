;(function (global) {
const htmlRootPattern = /<!doctype\s+html\b|<html\b/i;
const htmlTagPattern = /<\/?[a-z][\w:-]*(?:\s|\/?>)/i;
const htmlStartPattern = /^\s*(?:<!doctype\s+html\b|<\/?[a-z][\w:-]*(?:\s|\/?>))/i;
const htmlLanguageBlockPattern = /<(?:script|style)\b/i;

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
const cssRuleStartPattern = /(?:^|[}\n;])\s*((?:[.#][\w-]+|:{1,2}[\w-]+(?:\([^)]*\))?|[a-z][\w-]*|\*)(?:(?:[.#][\w-]+)|(?::{1,2}[\w-]+(?:\([^)]*\))?)|(?:\[[^\]]+\]))*)\s*\{/im;
const mixedCssRuleStartPattern = /(?:^|[}\n;])\s*((?:[.#][\w-]+|:{1,2}[\w-]+(?:\([^)]*\))?|[a-z][\w-]*|\*)(?:(?:[.#][\w-]+)|(?::{1,2}[\w-]+(?:\([^)]*\))?)|(?:\[[^\]]+\]))*)\s*\{/gim;
const javascriptCallPattern = /(?:^|[;\n])\s*[$A-Z_a-z][\w$]*\s*\(/m;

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

function isJavaScriptScriptType(openingTag) {
    const type = openingTag.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    if (!type) return true;

    const mimeType = (type[1] ?? type[2] ?? type[3] ?? '').split(';', 1)[0].trim().toLowerCase();
    return mimeType === 'module' ||
        /^(?:text|application)\/(?:javascript|ecmascript)$/.test(mimeType) ||
        mimeType === 'application/x-javascript';
}

function getEmbeddedBlocks(code, source, tagName) {
    const pattern = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}\\s*>`, 'gi');
    return Array.from(source.matchAll(pattern))
        .filter(match => {
            if (tagName !== 'script') return true;
            const openingTagLength = match[0].indexOf('>') + 1;
            const openingTag = code.slice(match.index, match.index + openingTagLength);
            return isJavaScriptScriptType(openingTag);
        })
        .map(match => {
        const contentStart = match.index + match[0].indexOf('>') + 1;
        return code.slice(contentStart, contentStart + match[1].length);
    });
}

function getInlineLanguageFlags(code, source) {
    const flags = { css: false, javascript: false };
    const tagPattern = /<[a-z][\w:-]*\b[^>]*>/gi;
    const attributePattern = /\s([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

    for (const match of source.matchAll(tagPattern)) {
        const originalTag = code.slice(match.index, match.index + match[0].length);
        for (const attribute of originalTag.matchAll(attributePattern)) {
            const name = attribute[1].toLowerCase();
            const value = attribute[2] ?? attribute[3] ?? attribute[4] ?? '';
            if (!value.trim()) continue;
            if (name === 'style') flags.css = true;
            if (/^on[a-z]/i.test(name)) flags.javascript = true;
        }
    }

    return flags;
}

function getCodeLocation(code, index) {
    const previousLineBreak = code.lastIndexOf('\n', index - 1);
    const line = code.slice(0, index).split('\n').length;
    return { startLine: line, startColumn: index - previousLineBreak };
}

function createValidationBlock(code, language, kind, label, startIndex, sourceCode = code) {
    return {
        language,
        kind,
        label,
        code,
        startIndex,
        ...getCodeLocation(sourceCode, startIndex),
    };
}

function getValidationBlocks(code, detection = detectLanguage(code)) {
    if (!code || !detection) return [];

    const detectedLanguages = new Set([detection.primary, ...detection.secondary].filter(Boolean));
    const source = maskCommentsAndStrings(code);
    const blocks = [];

    if (detectedLanguages.has('html')) {
        blocks.push(createValidationBlock(code, 'html', 'document', 'Documento HTML', 0));

        const embeddedPattern = /<(script|style)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;
        const embeddedCounts = { script: 0, style: 0 };
        for (const match of source.matchAll(embeddedPattern)) {
            const language = match[1].toLowerCase();
            const openingTagLength = match[0].indexOf('>') + 1;
            const openingTag = code.slice(match.index, match.index + openingTagLength);
            if (language === 'script' && !isJavaScriptScriptType(openingTag)) continue;
            const contentStart = match.index + match[0].indexOf('>') + 1;
            const content = code.slice(contentStart, contentStart + match[2].length);
            if (!content.trim()) continue;

            embeddedCounts[language] += 1;
            const languageName = language === 'script' ? 'JavaScript' : 'CSS';
            blocks.push(createValidationBlock(
                content,
                language === 'script' ? 'javascript' : 'css',
                'embedded',
                `Bloco ${languageName} <${language}> ${embeddedCounts[language]}`,
                contentStart,
                code
            ));
        }

        const tagPattern = /<[a-z][\w:-]*\b[^>]*>/gi;
        const attributePattern = /\s([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
        for (const tag of source.matchAll(tagPattern)) {
            const originalTag = code.slice(tag.index, tag.index + tag[0].length);
            for (const attribute of originalTag.matchAll(attributePattern)) {
                const name = attribute[1].toLowerCase();
                const value = attribute[2] ?? attribute[3] ?? attribute[4] ?? '';
                if (!value.trim()) continue;

                let language;
                if (name === 'style') language = 'css';
                else if (/^on[a-z]/i.test(name)) language = 'javascript';
                else continue;

                const equalsIndex = attribute[0].indexOf('=');
                const valueOffset = attribute[0].indexOf(value, equalsIndex + 1);
                const valueStart = tag.index + attribute.index + valueOffset;
                blocks.push(createValidationBlock(
                    value,
                    language,
                    language === 'css' ? 'inline-css' : 'inline-javascript',
                    `Atributo ${name}`,
                    valueStart,
                    code
                ));
            }
        }

        return blocks;
    }

    if (detectedLanguages.has('javascript') && detectedLanguages.has('css')) {
        const cssMatches = [];
        for (const match of source.matchAll(new RegExp(mixedCssRuleStartPattern.source, 'gim'))) {
            const startIndex = match.index + match[0].indexOf(match[1]);
            const openingIndex = match.index + match[0].length - 1;
            let depth = 0;
            let endIndex = source.length;
            for (let position = openingIndex; position < source.length; position += 1) {
                if (source[position] === '{') depth += 1;
                if (source[position] === '}') {
                    depth -= 1;
                    if (depth === 0) {
                        endIndex = position + 1;
                        break;
                    }
                }
            }
            if (!cssMatches.some(range => startIndex >= range.startIndex && startIndex < range.endIndex)) {
                cssMatches.push({ startIndex, endIndex });
            }
        }

        if (cssMatches.length) {
            const javascriptCharacters = code.split('');
            cssMatches.forEach(({ startIndex, endIndex }, index) => {
                const cssCode = code.slice(startIndex, endIndex);
                for (let position = startIndex; position < endIndex; position += 1) {
                    if (javascriptCharacters[position] !== '\n' && javascriptCharacters[position] !== '\r') {
                        javascriptCharacters[position] = ' ';
                    }
                }
                blocks.push(createValidationBlock(
                    cssCode,
                    'css',
                    'mixed',
                    `Bloco CSS ${index + 1}`,
                    startIndex,
                    code
                ));
            });

            const javascriptCode = javascriptCharacters.join('');
            if (javascriptCode.trim()) {
                blocks.unshift(createValidationBlock(
                    javascriptCode,
                    'javascript',
                    'mixed',
                    'Código JavaScript',
                    0,
                    code
                ));
            }
            return blocks;
        }
    }

    if (detection.primary) {
        const languageNames = { css: 'CSS', html: 'HTML', javascript: 'JavaScript' };
        blocks.push(createValidationBlock(
            code,
            detection.primary,
            'source',
            `Código ${languageNames[detection.primary]}`,
            0
        ));
    }

    return blocks;
}

function detectLanguage(code) {
    if (!code || code.trim() === '') {
        return { primary: null, secondary: [], unsupported: null };
    }

    const source = maskCommentsAndStrings(code);
    const hasHtmlRoot = htmlRootPattern.test(source);
    const hasHtml = hasHtmlRoot || htmlTagPattern.test(source);
    const startsWithHtml = htmlStartPattern.test(source);
    const hasEmbeddedLanguageBlock = htmlLanguageBlockPattern.test(source);
    const scriptBlocks = getEmbeddedBlocks(code, source, 'script');
    const styleBlocks = getEmbeddedBlocks(code, source, 'style');
    const inlineLanguages = getInlineLanguageFlags(code, source);
    const hasJavaScript =
        inlineLanguages.javascript ||
        scriptBlocks.some(block => block.trim() !== '') ||
        javascriptPatterns.some(pattern => pattern.test(source)) ||
        javascriptCallPattern.test(source);
    const hasCssAtRule = cssAtRulePattern.test(source);
    const hasCssRule = cssRuleStartPattern.test(source);
    const hasCss = inlineLanguages.css || styleBlocks.some(block => block.trim() !== '') || hasCssAtRule || hasCssRule;
    const unsupportedLanguage = Object.keys(unsupportedHeuristics).find(language =>
        unsupportedHeuristics[language].test(source)
    );

    const detected = [];
    if (hasHtml) detected.push('html');
    if (hasCss) detected.push('css');
    if (hasJavaScript) detected.push('javascript');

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
        unsupported = 'desconhecida';
    }

    const secondary = primary ? detected.filter(language => language !== primary) : [];
    return { primary, secondary, unsupported };
}

global.CodeValidator = global.CodeValidator || {};
global.CodeValidator.detectLanguage = detectLanguage;
global.CodeValidator.getValidationBlocks = getValidationBlocks;
})(globalThis);
