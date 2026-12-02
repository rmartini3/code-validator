;(function (global) {
class LanguageTips {
    constructor() {
        this.examples = [
            {
                id: 'html-document',
                language: 'html',
                title: 'Documento semântico',
                description: 'Estrutura de documento, metadados e regiões semânticas.',
                code: `<!doctype html>
<html lang="pt-BR">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Página de exemplo</title>
</head>
<body>
    <header><h1>Meu projeto</h1></header>
    <nav aria-label="Navegação principal"><a href="#conteudo">Ir ao conteúdo</a></nav>
    <main id="conteudo">
        <section aria-labelledby="sobre">
            <h2 id="sobre">Sobre</h2>
            <p>Conteúdo principal da página.</p>
        </section>
    </main>
    <footer>Informações de rodapé</footer>
</body>
</html>`
            },
            {
                id: 'html-headings-lists',
                language: 'html',
                title: 'Títulos e listas',
                description: 'Hierarquia de títulos e listas ordenadas e não ordenadas.',
                code: `<article>
    <h1>Guia de estudos</h1>
    <h2>Assuntos</h2>
    <ul>
        <li>HTML semântico</li>
        <li>CSS responsivo</li>
    </ul>
    <h2>Próximas etapas</h2>
    <ol>
        <li>Escrever o conteúdo</li>
        <li>Revisar a acessibilidade</li>
    </ol>
</article>`
            },
            {
                id: 'html-links-images',
                language: 'html',
                title: 'Links e imagens acessíveis',
                description: 'Texto de link significativo e alternativa textual para imagem.',
                code: `<figure>
    <img src="paisagem.jpg" alt="Montanhas ao amanhecer">
    <figcaption>Uma descrição opcional da imagem.</figcaption>
</figure>
<p><a href="/sobre.html">Conheça o projeto</a></p>`
            },
            {
                id: 'html-form',
                language: 'html',
                title: 'Formulário com rótulos',
                description: 'Campos associados a labels e validação nativa do navegador.',
                code: `<form>
    <label for="email">E-mail</label>
    <input id="email" name="email" type="email" autocomplete="email" required>

    <label for="assunto">Assunto</label>
    <select id="assunto" name="assunto">
        <option value="">Selecione</option>
        <option value="duvida">Dúvida</option>
    </select>

    <button type="submit">Enviar</button>
</form>`
            },
            {
                id: 'html-table',
                language: 'html',
                title: 'Tabela de dados',
                description: 'Caption, cabeçalhos e relações de coluna em tabelas.',
                code: `<table>
    <caption>Horas de estudo</caption>
    <thead>
        <tr><th scope="col">Dia</th><th scope="col">Horas</th></tr>
    </thead>
    <tbody>
        <tr><th scope="row">Segunda</th><td>2</td></tr>
        <tr><th scope="row">Terça</th><td>1</td></tr>
    </tbody>
</table>`
            },
            {
                id: 'css-box-model',
                language: 'css',
                title: 'Seletores e box model',
                description: 'Seletores, herança e controle previsível de dimensões.',
                code: `*,
*::before,
*::after {
    box-sizing: border-box;
}

.card {
    width: min(100%, 32rem);
    margin-inline: auto;
    padding: 1.5rem;
    border: 1px solid #cbd5e1;
    border-radius: 0.75rem;
}`
            },
            {
                id: 'css-variables',
                language: 'css',
                title: 'Cores e tipografia',
                description: 'Custom properties e escala tipográfica fluida.',
                code: `:root {
    --color-brand: #1769aa;
    --color-text: #1f2937;
    --space: 1rem;
}

body {
    color: var(--color-text);
    font-family: system-ui, sans-serif;
    line-height: 1.6;
}

h1 {
    font-size: clamp(2rem, 5vw, 3.5rem);
}`
            },
            {
                id: 'css-flexbox',
                language: 'css',
                title: 'Layout com Flexbox',
                description: 'Alinhamento e distribuição de itens em uma dimensão.',
                code: `.toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
}`
            },
            {
                id: 'css-grid',
                language: 'css',
                title: 'Layout com Grid',
                description: 'Colunas adaptáveis sem depender de larguras fixas.',
                code: `.cards {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: 1rem;
}`
            },
            {
                id: 'css-responsive',
                language: 'css',
                title: 'Responsividade e foco',
                description: 'Media query, foco de teclado e preferência por menos movimento.',
                code: `button:focus-visible {
    outline: 3px solid #1769aa;
    outline-offset: 3px;
}

@media (max-width: 40rem) {
    .toolbar {
        align-items: stretch;
        flex-direction: column;
    }
}

@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        scroll-behavior: auto;
        animation-duration: 0.01ms;
        transition-duration: 0.01ms;
    }
}`
            },
            {
                id: 'js-values',
                language: 'javascript',
                title: 'Variáveis e valores',
                description: 'const, let, tipos primitivos e template strings.',
                code: `const nome = 'Rafa';
let tentativas = 0;
const ativo = true;
const tecnologias = ['HTML', 'CSS', 'JavaScript'];

tentativas += 1;
const mensagem = \`Olá, \${nome}. Tentativa \${tentativas}.\`;
console.log(mensagem, ativo, tecnologias);`
            },
            {
                id: 'js-conditions-loops',
                language: 'javascript',
                title: 'Condições e repetição',
                description: 'if/else, comparação e iteração com for...of.',
                code: `const notas = [8, 6, 9];
let soma = 0;

for (const nota of notas) {
    soma += nota;
}

const media = soma / notas.length;
if (media >= 7) {
    console.log('Aprovado');
} else {
    console.log('Continue praticando');
}`
            },
            {
                id: 'js-functions',
                language: 'javascript',
                title: 'Funções',
                description: 'Parâmetros, valor padrão, retorno e arrow functions.',
                code: `function saudacao(nome = 'pessoa') {
    return \`Olá, \${nome}!\`;
}

const dobrar = (numero) => numero * 2;

console.log(saudacao('Rafa'));
console.log(dobrar(4));`
            },
            {
                id: 'js-arrays-objects',
                language: 'javascript',
                title: 'Arrays e objetos',
                description: 'Estruturas de dados e métodos map/filter.',
                code: `const tarefas = [
    { titulo: 'Revisar HTML', concluida: true },
    { titulo: 'Praticar CSS', concluida: false },
];

const pendentes = tarefas
    .filter((tarefa) => !tarefa.concluida)
    .map((tarefa) => tarefa.titulo);

console.log(pendentes);`
            },
            {
                id: 'js-dom-events',
                language: 'javascript',
                title: 'DOM e eventos',
                description: 'Eventos de formulário e atualização segura com textContent.',
                code: `const formulario = document.querySelector('#formulario');
const saida = document.querySelector('#mensagem');

formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const dados = new FormData(formulario);
    const nome = dados.get('nome');
    saida.textContent = \`Olá, \${nome}!\`;
});`
            }
        ];
    }

    getExample(id) {
        return this.examples.find(example => example.id === id);
    }

    getAllExamples() {
        return this.examples;
    }
}

global.CodeValidator = global.CodeValidator || {};
global.CodeValidator.LanguageTips = LanguageTips;
})(globalThis);
