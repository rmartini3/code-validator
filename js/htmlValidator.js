;(function (global) {
function validateHtml(code, settings) {
    const issues = [];
    const isDocument = /<!doctype\s+html\b|<html\b/i.test(code);
    const source = code
        .replace(/<!--[\s\S]*?-->/g, comment => comment.replace(/[^\n]/g, ''))
        .replace(/<(script|style)(?=[\s>])[^>]*>[\s\S]*?<\/\1\s*>/gi, block => block.replace(/[^\n]/g, ''));

    if (settings.checkAccessibility) {
        const imageTags = [...source.matchAll(/<img(?=[\s>])[^>]*>/gi)];
        imageTags.forEach(image => {
            if (/\salt\s*=/i.test(image[0])) return;
            issues.push({
                line: source.slice(0, image.index).split('\n').length,
                reason: 'Acessibilidade: uma imagem não possui o atributo "alt".',
                type: 'warning'
            });
        });

        if (isDocument) {
            const title = source.match(/<title(?=[\s>])[^>]*>([\s\S]*?)<\/title\s*>/i);
            const titleText = title?.[1].replace(/<[^>]*>/g, '').trim();
            if (!titleText) {
                issues.push({
                    line: 1,
                    reason: 'Acessibilidade: inclua um <title> descritivo no documento.',
                    type: 'warning'
                });
            }

            const htmlTag = source.match(/<html(?=[\s>])[^>]*>/i)?.[0] || '';
            const lang = htmlTag.match(/(?:^|\s)lang\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
            if (!lang || !(lang[1] || lang[2] || lang[3] || '').trim()) {
                issues.push({
                    line: 1,
                    reason: 'Acessibilidade: defina o idioma da página com o atributo lang em <html>.',
                    type: 'warning'
                });
            }
        }
    }

    return issues;
}

global.CodeValidator = global.CodeValidator || {};
global.CodeValidator.validateHtml = validateHtml;
})(globalThis);