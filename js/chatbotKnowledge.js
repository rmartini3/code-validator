/**
 * Centralized knowledge base for the chatbot.
 */
export const knowledgeBase = {
    help: {
        keywords: ['ajuda', 'help', 'o que você faz', 'comandos'],
        response: `Eu posso te ajudar de várias formas!
            <ul>
                <li><strong>Validar Código:</strong> Cole seu código, selecione a linguagem e clique em "Validar".</li>
                <li><strong>Formatar Código:</strong> Use o botão "Formatar" para organizar seu código.</li>
                <li><strong>Ver Exemplos:</strong> Clique em "Exemplos" para ver um código de exemplo.</li>
                <li><strong>Tirar Dúvidas:</strong> Pergunte-me sobre conceitos de HTML, CSS e JS.</li>
                <li><strong>Usar Playbooks:</strong> Vá em "Configurações" para carregar cenários de código comuns.</li>
            </ul>`
    },
    greeting: {
        keywords: ['olá', 'oi', 'e aí', 'bom dia', 'boa tarde', 'boa noite'],
        response: 'Olá! Sou seu assistente de código. Como posso ajudar você hoje?'
    },
    whatIsHtml: {
        keywords: ['o que é html', 'defina html'],
        response: 'HTML (HyperText Markup Language) é a linguagem de marcação padrão para criar páginas web e estruturar seu conteúdo. Pense nela como o "esqueleto" de um site.'
    },
    whatIsCss: {
        keywords: ['o que é css', 'defina css'],
        response: 'CSS (Cascading Style Sheets) é uma linguagem usada para descrever a apresentação de um documento escrito em HTML. Ela controla cores, fontes, espaçamentos e layouts, sendo a "roupa" do site.'
    },
    whatIsJs: {
        keywords: ['o que é javascript', 'o que é js', 'defina javascript'],
        response: 'JavaScript é uma linguagem de programação que permite implementar funcionalidades complexas em páginas web. Ela adiciona interatividade, como animações, validação de formulários e atualizações dinâmicas de conteúdo. É o "cérebro" que dá vida ao site.'
    },
    letVsConst: {
        keywords: ['let e const', 'diferença entre let e const', 'let vs const'],
        response: `
            <div class="message-title">Diferença: <code>let</code> vs <code>const</code></div>
            <p>Ambas são formas modernas de declarar variáveis em JavaScript (ES6+), com escopo de bloco, mas têm uma diferença crucial:</p>
            <ul>
                <li><strong><code>let</code>:</strong> Permite que você <strong>reatribua</strong> o valor da variável. Use quando o valor da variável precisa mudar.</li>
                <li><strong><code>const</code>:</strong> Cria uma referência <strong>constante</strong> a um valor. Você <strong>não pode reatribuir</strong> a variável.</li>
            </ul>
            <p><strong>Boa Prática (Padrão de Qualidade):</strong> Use <code>const</code> por padrão. Mude para <code>let</code> apenas se você souber que precisará reatribuir a variável. Isso torna seu código mais previsível e menos propenso a bugs.</p>
            <pre><code>// Exemplo com let
let contador = 0;
contador = 1; // Válido

// Exemplo com const
const nome = "Ana";
// nome = "Bia"; // Inválido! Lançará um TypeError.</code></pre>
        `
    },
    strictVsLoose: {
        keywords: ['== vs ===', '== e ===', 'diferença entre == e ===', 'comparação estrita'],
        response: `
            <div class="message-title">Comparação: <code>==</code> (Abstrata) vs <code>===</code> (Estrita)</div>
            <p>A principal diferença está em como eles lidam com tipos de dados diferentes:</p>
            <ul>
                <li><strong><code>==</code> (Igualdade Abstrata/Fraca):</strong> Compara dois valores após <strong>converter</strong> um ou ambos para um tipo comum (coerção de tipo). Isso pode levar a resultados inesperados.</li>
                <li><strong><code>===</code> (Igualdade Estrita):</strong> Compara os valores <strong>sem</strong> fazer coerção de tipo. Se os tipos forem diferentes, o resultado é sempre <code>false</code>.</li>
            </ul>
            <p><strong>Boa Prática (Padrão de Qualidade):</strong> <strong>Sempre</strong> use <code>===</code> para comparações. Isso torna seu código mais seguro, previsível e fácil de depurar, evitando bugs causados por coerção de tipo implícita.</p>
            <pre><code>// Exemplo
'5' == 5;   // true (string '5' é convertida para o número 5)
'5' === 5;  // false (os tipos são diferentes: string vs número)

0 == false;   // true (false é convertido para 0)
0 === false;  // false (os tipos são diferentes: número vs booleano)</code></pre>
        `
    },
    default: {
        keywords: [],
        response: "Desculpe, ainda estou aprendendo e não entendi sua pergunta. Minha principal função é analisar e formatar código. Tente perguntar 'ajuda' para ver o que posso fazer."
    }
};

/**
 * Pre-defined code scenarios for testing and learning.
 */
export const playbooks = [
    {
        id: 'html-img-no-alt',
        title: 'HTML: Imagem sem atributo "alt"',
        code: `<!DOCTYPE html>
<html>
<body>
    <h1>Problema de Acessibilidade</h1>
    <img src="imagem.jpg">
</body>
</html>`
    },
    {
        id: 'html-a-no-href',
        title: 'HTML: Link sem atributo "href"',
        code: `<!DOCTYPE html>
<html>
<body>
    <a>Este é um link quebrado</a>
</body>
</html>`
    },
    {
        id: 'css-unbalanced-braces',
        title: 'CSS: Chaves desbalanceadas',
        code: `body {
    color: #333;
    font-size: 16px;

.container {
    width: 100%;
}`
    },
    {
        id: 'js-jshint-error',
        title: 'JS: Erro de sintaxe (JSHint)',
        code: `function minhaFuncao() {
    let x = 10
    return x
}`
    }
];