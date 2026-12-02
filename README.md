# Validador de Códigos v1.0.0

Repositório: [github.com/rmartini3/code-validator](https://github.com/rmartini3/code-validator).

Ferramenta front-end para analisar HTML, CSS e JavaScript no navegador. O código de entrada não é executado nem enviado para um servidor.

## Funcionalidades

- **Análise local:** JSHint para JavaScript, verificações básicas de acessibilidade em HTML e consistência de indentação em CSS.
- **Detecção de linguagem:** reconhece HTML, CSS e JavaScript por sinais sintáticos; a seleção manual continua disponível para trechos ambíguos e é reavaliada quando o conteúdo muda de linguagem.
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

Sirva a pasta do projeto com um servidor HTTP local para que os módulos JavaScript sejam carregados corretamente. Por exemplo, use a extensão Live Server do VS Code e abra a página servida. O projeto não requer back-end nem acesso à internet para análise, formatação ou upload local.

Para publicar, sirva os arquivos como um site estático sob HTTPS. O modo URL só funciona para páginas HTML acessíveis na mesma origem da ferramenta; não é um proxy para sites externos.

## Termos e referências

- Consulte [Termos de Uso e Responsabilidade](./termos.html).
- [W3C](https://www.w3.org/) e [WAI](https://www.w3.org/WAI/) (iniciativa de acessibilidade do W3C).
- [WHATWG HTML Living Standard](https://whatwg.org/) e [Ecma International](https://www.ecma-international.org/) (ECMAScript).

© 2026 - Rafael Martiniano | Todos os direitos reservados.
