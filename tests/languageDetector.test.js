import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const browserContext = {
    document: {
        addEventListener() {},
    },
};

for (const filename of ['languageDetector.js', 'LanguageTips.js', 'htmlValidator.js', 'cssValidator.js', 'main.js']) {
    const source = await readFile(new URL(`../js/${filename}`, import.meta.url), 'utf8');
    runInNewContext(source, browserContext, { filename });
}

const detectLanguage = browserContext.CodeValidator.detectLanguage;
const getValidationBlocks = browserContext.CodeValidator.getValidationBlocks;
const validateCss = browserContext.CodeValidator.validateCss;
const validateHtml = browserContext.CodeValidator.validateHtml;
const toLocalValue = value => JSON.parse(JSON.stringify(value));

const cases = [
    {
        name: 'returns no languages for empty input',
        code: ' \n\t',
        expected: { primary: null, secondary: [], unsupported: null },
    },
    {
        name: 'detects an HTML doctype and document',
        code: '<!doctype html><html lang="pt-BR"><body><h1>Olá</h1></body></html>',
        expected: { primary: 'html', secondary: [], unsupported: null },
    },
    {
        name: 'detects standalone CSS',
        code: '.card { color: red; background-color: white; }',
        expected: { primary: 'css', secondary: [], unsupported: null },
    },
    {
        name: 'detects standalone JavaScript',
        code: 'const answer = 42; console.log(answer);',
        expected: { primary: 'javascript', secondary: [], unsupported: null },
    },
    {
        name: 'detects JavaScript function calls inside HTML script blocks',
        code: '<section><script>alert("ready")</script></section>',
        expected: { primary: 'html', secondary: ['javascript'], unsupported: null },
    },
    {
        name: 'detects CSS inside HTML style blocks',
        code: '<html><style>body { color: red; }</style></html>',
        expected: { primary: 'html', secondary: ['css'], unsupported: null },
    },
    {
        name: 'detects CSS in inline style attributes',
        code: '<div style="color: red">Texto</div>',
        expected: { primary: 'html', secondary: ['css'], unsupported: null },
    },
    {
        name: 'detects JavaScript in inline event attributes',
        code: '<button onclick="alert(1)">Ação</button>',
        expected: { primary: 'html', secondary: ['javascript'], unsupported: null },
    },
    {
        name: 'reports HTML, CSS, and JavaScript together',
        code: '<!doctype html><html><style>.card { color: red; }</style><button onclick="run()">Ação</button><script>run()</script></html>',
        expected: { primary: 'html', secondary: ['css', 'javascript'], unsupported: null },
    },
    {
        name: 'detects CSS alongside standalone JavaScript',
        code: 'const ready = true;\n.card { color: red; }',
        expected: { primary: 'javascript', secondary: ['css'], unsupported: null },
    },
    {
        name: 'does not classify markup inside JavaScript strings as HTML',
        code: 'const markup = `<div style="color: red" onclick="run()">`;',
        expected: { primary: 'javascript', secondary: [], unsupported: null },
    },
    {
        name: 'ignores HTML comments and external script references as embedded code',
        code: '<html><!-- <style>body{color:red}</style><script>run()</script> --><script src="/app.js"></script></html>',
        expected: { primary: 'html', secondary: [], unsupported: null },
    },
    {
        name: 'does not treat JSON data blocks as JavaScript',
        code: '<html><script type="application/json">{"name":"example"}</script></html>',
        expected: { primary: 'html', secondary: [], unsupported: null },
    },
    {
        name: 'reports unsupported languages',
        code: 'def greet(name):\n    print(name)',
        expected: { primary: null, secondary: [], unsupported: 'Python' },
    },
];

for (const { name, code, expected } of cases) {
    test(name, () => {
        assert.deepEqual(JSON.parse(JSON.stringify(detectLanguage(code))), expected);
    });
}

test('loads application scripts without ES module imports', () => {
    assert.equal(typeof browserContext.CodeValidator.LanguageTips, 'function');
    assert.equal(typeof browserContext.CodeValidator.validateHtml, 'function');
    assert.equal(typeof browserContext.CodeValidator.validateCss, 'function');
});

test('extracts embedded languages with original source locations', () => {
    const code = '<html>\n<style>\nbody { color: red; }\n</style>\n<script>\nconst value = 1;\n</script>\n</html>';
    const blocks = getValidationBlocks(code);

    assert.deepEqual(toLocalValue(blocks.map(block => ({
        language: block.language,
        label: block.label,
        startLine: block.startLine,
    }))), [
        { language: 'html', label: 'Documento HTML', startLine: 1 },
        { language: 'css', label: 'Bloco CSS <style> 1', startLine: 2 },
        { language: 'javascript', label: 'Bloco JavaScript <script> 1', startLine: 5 },
    ]);
});

test('extracts inline handlers and styles as separate code blocks', () => {
    const blocks = getValidationBlocks('<button onclick="run()">OK</button><div style="color: red"></div>');

    assert.deepEqual(toLocalValue(blocks.slice(1).map(block => ({
        language: block.language,
        label: block.label,
    }))), [
        { language: 'javascript', label: 'Atributo onclick' },
        { language: 'css', label: 'Atributo style' },
    ]);
});

test('separates CSS rules from JavaScript in mixed source text', () => {
    const blocks = getValidationBlocks('const ready = true;\n.card { color: red;');

    assert.deepEqual(toLocalValue(blocks.map(block => block.language)), ['javascript', 'css']);
    assert.match(blocks[0].code, /const ready = true/);
    assert.doesNotMatch(blocks[0].code, /\.card/);
    assert.match(blocks[1].code, /\.card/);
    assert.equal(validateCss(blocks[1].code, { checkIndentation: true })[0].type, 'error');
});

test('checks CSS delimiters and ignores delimiters inside strings', () => {
    assert.deepEqual(toLocalValue(validateCss('.card { content: "}"; }', { checkIndentation: true })), []);
    assert.equal(validateCss('.card { color: red;', { checkIndentation: true })[0].line, 1);
    assert.equal(validateCss('.card }', { checkIndentation: true })[0].type, 'error');
});

test('reports the line with inconsistent CSS indentation', () => {
    const issues = toLocalValue(validateCss('\t.card { color: red; }\n  .other { color: blue; }', {
        checkIndentation: true,
    }));

    assert.equal(issues[0].line, 2);
    assert.equal(issues[0].type, 'warning');
});

test('does not require document metadata when validating an HTML fragment', () => {
    assert.deepEqual(toLocalValue(validateHtml('<p>Trecho HTML</p>', { checkAccessibility: true })), []);
    assert.equal(validateHtml('<img src="foto.png">', { checkAccessibility: true }).length, 1);
});
