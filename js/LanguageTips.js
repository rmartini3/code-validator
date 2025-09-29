// js/LanguageTips.js

export class LanguageTips {
    constructor() {
        this.examples = {
            html: {
                title: 'HTML Básico',
                code: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <title>Página de Exemplo</title>
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <h1>Olá, Mundo!</h1>
    <p>Este é um parágrafo de exemplo.</p>
    <button onclick="alert('Clicado!')">Clique em mim</button>
</body>
</html>`
            },
            css: {
                title: 'CSS - Estilo de Botão',
                code: `body {
    font-family: sans-serif;
    display: grid;
    place-items: center;
    height: 100vh;
}

.button {
    background-color: #007bff;
    color: white;
    padding: 10px 20px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
}`
            },
            javascript: {
                title: 'JavaScript - Função Simples',
                code: `function saudacao(nome) {
    if (nome) {
        console.log("Olá, " + nome + "!");
    } else {
        console.log("Olá, mundo!");
    }
}

saudacao("Usuário");`
            }
        };
    }

    getExample(lang) {
        return this.examples[lang];
    }

    getAllExamples() {
        return this.examples;
    }
}