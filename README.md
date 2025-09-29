# Validador de Códigos Avançado

Um validador de código front-end moderno e interativo, projetado para ajudar desenvolvedores e estudantes a escreverem código HTML, CSS e JavaScript de alta qualidade. A ferramenta oferece uma interface amigável com detecção automática de linguagem, validação sob demanda e recursos educacionais.

## ✨ Funcionalidades (Versão 1.0 - Front-end)

- **Arquitetura Moderna:** Construído com uma arquitetura JavaScript orientada a objetos (classe `App`), garantindo um código limpo, modular e de fácil manutenção.
- **Detecção Automática de Linguagem:** Cole seu código e a ferramenta identifica automaticamente se é HTML, CSS ou JavaScript.
- **Validação Sob Demanda:**
    - **JavaScript:** Análise detalhada de sintaxe e erros com **JSHint**.
    - **HTML:** Verificações de acessibilidade (ex: `alt` em imagens, presença de `<title>`).
    - **CSS:** Verificação de consistência de indentação.
- **Embelezar Código:** Formatação automática de código HTML, CSS e JS com um clique, utilizando **Prettier**.
- **Múltiplos Modos de Entrada:** Insira o código via editor de texto, upload de arquivo (com drag-and-drop) ou simulação de busca por URL.
- **Interface Personalizável:**
    - **Tema Claro e Escuro:** Alterne entre os temas para maior conforto visual, com persistência no `localStorage`.
    - **Painéis Configuráveis:** Alterne entre os modos de entrada e acesse as configurações.
    - **Barra Lateral Retrátil:** Maximize o espaço para o código.
- **Exemplos de Código:** Acesse um popup com exemplos práticos para cada linguagem, ideal para aprendizado e testes.

### 🚀 Funcionalidades Planejadas (com Back-end)

- Validação de código usando as APIs oficiais do **W3C**.
- Análise de acessibilidade com a biblioteca **axe-core**.
- Verificação de boas práticas de **Programação Orientada a Objetos (POO)** em JavaScript.
- Geração de **Pseudocódigo** a partir de código JavaScript usando IA.

## 🛠️ Tecnologias Utilizadas

- **HTML5** (com foco em semântica e ARIA)
- **CSS3** (Flexbox, Grid, Variáveis, Tema Escuro)
- **JavaScript (ES6+)** (Módulos, Async/Await, DOM)
- **Bibliotecas (via CDN):** JSHint, Prettier, Font Awesome.

## 🚀 Como Executar Localmente

Como este é um projeto puramente front-end (na V1), você pode executá-lo de duas formas:

1.  Clone o repositório:
    ```bash
    git clone https://github.com/seu-usuario/seu-repositorio.git
    ```
2.  Navegue até a pasta do projeto:
    ```bash
    cd validador-codigo
    ```
3.  **Opção A (Recomendado):** Use um servidor local (como o `Live Server` do VS Code) para servir os arquivos. Isso garante que os módulos JavaScript (`type="module"`) funcionem corretamente.
4.  **Opção B:** Abra o arquivo `index.html` diretamente no seu navegador de preferência (Chrome, Firefox, etc.).

##  acknowledgements

Este projeto utiliza e se baseia nos padrões e ferramentas fornecidos pelo **World Wide Web Consortium (W3C)** e pela **Web Accessibility Initiative (WAI)** para garantir a qualidade e a precisão das validações.

- W3C Validator
- WAI Tutorials

## 📜 Licença

Este projeto está licenciado sob a Licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

---

Desenvolvido com ❤️ por Rafael Martiniano