# Validador de Códigos v1.0.0

Repositório: [github.com/rmartini3/code-validator](https://github.com/rmartini3/code-validator).

Ferramenta front-end para analisar HTML, CSS e JavaScript no navegador. O código de entrada não é executado nem enviado para um servidor.

![Prévia do Validador de Códigos com um exemplo de análise HTML](./images/project-preview.png)

## Funcionalidades

- **Análise local:** JSHint para JavaScript, verificações básicas de acessibilidade em HTML e consistência de indentação e delimitadores em CSS.
- **Detecção de linguagem:** reconhece HTML, CSS e JavaScript por sinais sintáticos; a seleção manual continua disponível para trechos ambíguos e é reavaliada quando o conteúdo muda de linguagem.
- **Validação por escopo:** valida o código inteiro ou somente o trecho selecionado, separa JavaScript/CSS em documentos HTML e associa os apontamentos à linguagem, bloco e linha originais.
- **JavaScript moderno:** JSHint analisa sintaxe até ECMAScript 2020 (ES11).
- **Formatação:** Prettier para HTML, CSS e JavaScript. Formatar altera o texto do editor, mas não substitui a validação.
- **Entrada de código:** editor, upload e arrastar e soltar arquivos de texto de até 1 MB.
- **Análise por URL:** carrega como texto somente a raiz ou um caminho `.htm`/`.html` da mesma origem, sem query, fragmento ou redirecionamento. Exige HTTPS fora de `localhost`. Nenhum script, link ou recurso da página carregada é aberto ou executado.
- **Exemplos e playbooks:** 15 exemplos básicos de HTML, CSS e JavaScript.
- **Interface:** temas claro/escuro, título centralizado, layout adaptável, navegação por teclado, foco visível e ajuda organizada em passos e perguntas frequentes.
- **Termos e responsabilidade:** página `termos.html` explica o processamento local, as limitações dos validadores, o uso da URL e as responsabilidades de quem utiliza.
- **Rodapé:** logos oficiais W3C e WAI, ligados aos respectivos sites e exibidos como referências, sem sugerir afiliação ou endosso.

## Segurança e limitações

- A análise acontece no navegador. O conteúdo digitado, colado ou carregado localmente não é enviado pela ferramenta a um serviço remoto.
- A leitura por URL faz uma requisição somente à origem atual. O servidor de hospedagem pode registrar dados técnicos normais da requisição; URLs externas são bloqueadas.
- O limite de entrada e de arquivos é 1 MB. Na leitura por URL, o tamanho é limitado durante a transferência e há timeout de 8 segundos.
- A validação HTML examina o texto sem criar um documento no navegador; scripts, imagens e outros recursos da entrada não são carregados.
- JSHint 2.13.6, Prettier 3.10.1, plugins do Prettier, fontes do sistema e ícones SVG locais são distribuídos no projeto; não é necessário buscar essas dependências em CDNs.
- Os logos W3C/WAI em `logo/` são provenientes do site oficial da [WAI](https://www.w3.org/WAI/) e seguem a [política de uso de logos do W3C](https://www.w3.org/policies/logos/).
- As verificações HTML e CSS são deliberadamente básicas e não substituem validadores oficiais, uma auditoria de acessibilidade ou uma revisão de segurança.
- A interface segue práticas de acessibilidade, mas não possui certificação nem declaração de conformidade WCAG/W3C.

## Tecnologias e dependências

- HTML5, CSS3 e JavaScript (ES modules).
- Referências: W3C/WAI, WHATWG (HTML) e Ecma International (ECMAScript); não há afiliação ou endosso dessas organizações.
- JSHint 2.13.6 em `vendor/jshint/`.
- Prettier 3.10.1 e plugins HTML, Babel, ESTree e PostCSS em `vendor/prettier/`.
- Licenças de terceiros em `vendor/licenses/`.

## Como executar

Para usar localmente, abra `index.html` diretamente no navegador. O editor, a validação, a formatação, os exemplos e o upload funcionam sem servidor, instalação ou acesso à internet. A função URL requer acesso por uma origem HTTP(S) — HTTPS em produção ou localhost durante o desenvolvimento; ao abrir o arquivo diretamente, use o editor ou o upload.

Para publicar, sirva os arquivos como um site estático sob HTTPS. O modo URL só funciona para páginas HTML acessíveis na mesma origem da ferramenta; não é um proxy para sites externos.

## Testes e integração contínua

Execute `npm test` para verificar a detecção de HTML, CSS, JavaScript e trechos com linguagens combinadas. Os testes usam o executor nativo do Node.js e não instalam dependências externas. O GitHub Actions executa essa suíte em pushes e pull requests para `main`.

A publicação continua sendo estática. Não há workflow de deploy neste repositório porque nenhum provedor ou ambiente de produção está configurado aqui; conecte o repositório ao provedor de hospedagem escolhido para habilitar o deploy contínuo.

## Termos e referências

- Consulte [Termos de Uso e Responsabilidade](./termos.html).
- [W3C](https://www.w3.org/) e [WAI](https://www.w3.org/WAI/) (iniciativa de acessibilidade do W3C).
- [WHATWG HTML Living Standard](https://whatwg.org/) e [Ecma International](https://www.ecma-international.org/) (ECMAScript).

© 2026 - Rafael Martiniano | Todos os direitos reservados.
