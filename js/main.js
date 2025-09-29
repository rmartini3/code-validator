/**
 * @file js/main.js
 * @description Ponto de entrada principal da aplicação.
 * Contém a classe `App` que gerencia o estado, os elementos do DOM e os eventos,
 * orquestrando toda a funcionalidade do validador de código.
 */

import { detectLanguage } from './languageDetector.js';
import { validateHtml } from './validators/htmlValidator.js';
import { validateCss } from './validators/cssValidator.js';
import { LanguageTips } from './LanguageTips.js';

/**
 * @class App
 * @description Classe principal que encapsula toda a lógica da aplicação.
 */
class App {
    // O construtor é executado assim que a classe é instanciada.
    constructor() {
        // --- 1. Cache de Elementos do DOM ---
        // Armazenamos referências a todos os elementos da interface que vamos manipular.
        // Isso melhora a performance, pois evita que o JavaScript precise procurar
        // os mesmos elementos no documento HTML repetidamente.
        this.nodes = {
            codeInput: document.getElementById('codeInput'),
            runButton: document.getElementById('runButton'),
            clearEditorButton: document.getElementById('clearEditorButton'), // Botão "Limpar" do editor
            clearResultsButton: document.getElementById('clearButton'),     // Botão "Limpar Resultados"
            formatButton: document.getElementById('formatButton'),
            themeToggleButton: document.getElementById('themeToggle'),
            examplesButton: document.getElementById('examplesButton'),
            resultsBox: document.getElementById('resultsBox'),
            langIcons: document.querySelectorAll('.sidebar .lang-icon'),
            popupOverlay: document.getElementById('popupOverlay'),
            examplesPopup: document.getElementById('examplesPopup'),
            popupContent: document.getElementById('popupContent'),
            closePopupButton: document.getElementById('closePopup'),
            useExampleButton: document.getElementById('useExample'),
            copyExampleButton: document.getElementById('copyExample'),
            tabButtons: document.querySelectorAll('.input-mode-tabs .tab-btn'),
            inputPanels: document.querySelectorAll('.input-mode-panel'),
            dropZone: document.getElementById('dropZone'),
            fileInput: document.getElementById('fileInput'),
            sidebar: document.querySelector('.sidebar'),
            sidebarToggleButton: document.getElementById('sidebarToggle'),
            loaderOverlay: document.getElementById('loader-overlay'),
            urlInput: document.getElementById('urlInput'),
            fetchUrlButton: document.getElementById('fetchUrlButton'),
            checkIndentation: document.getElementById('checkIndentation'),
            checkAccessibility: document.getElementById('checkAccessibility'),
            playbookSelect: document.getElementById('playbookSelect'),
            // Adicione outros elementos do DOM aqui conforme necessário
        };

        // --- 2. Estado da Aplicação ---
        // `this.state` é um objeto central que guarda todas as informações dinâmicas
        // da aplicação, como a linguagem atual, o tema, as configurações, etc.
        // Manter o estado centralizado facilita o gerenciamento e a depuração.
        this.state = {
            currentPrimaryLanguage: null,
            currentSecondaryLanguages: [],
            currentUnsupportedLanguage: null,
            theme: localStorage.getItem('theme') || 'light',
            selectedExampleCode: '',
            currentInputMode: 'code',
            settings: {
                checkIndentation: true,
                checkAccessibility: true,
            }
        };

        // Instancia classes de utilidade que fornecem dados ou funcionalidades.
        this.languageTips = new LanguageTips();

        // Inicia a aplicação.
        this._initializeApp();
    }

    /**
     * @private
     * @method _initializeApp
     * @description Orquestra a inicialização da aplicação, chamando os métodos
     * para carregar configurações e anexar os manipuladores de eventos.
     */
    _initializeApp() {
        this._loadInitialSettings(); // Carrega dados salvos (tema, configurações).
        this._bindEvents(); // Conecta os botões e inputs às suas funções.
        console.log("Validador de Códigos inicializado."); // Mensagem para o console do dev.
    }

    /**
     * @private
     * @method _loadInitialSettings
     * Carrega as configurações iniciais da aplicação (ex: tema).
     */
    _loadInitialSettings() {
        document.body.dataset.theme = this.state.theme;

        // Carregar configurações salvas
        const savedSettings = JSON.parse(localStorage.getItem('validatorSettings'));
        // Se existirem configurações salvas, atualiza o estado da aplicação.
        if (savedSettings) {
            this.state.settings = savedSettings;
        }

        this.nodes.checkIndentation.checked = this.state.settings.checkIndentation;
        this.nodes.checkAccessibility.checked = this.state.settings.checkAccessibility;
    }

    /**
     * @private
     * @method _bindEvents
     * Anexa todos os event listeners aos elementos do DOM.
     * Centralizar todos os `addEventListener` aqui facilita a manutenção.
     */
    _bindEvents() {
        // O `.bind(this)` é crucial para garantir que, dentro dos métodos, a palavra-chave `this`
        // se refira à instância da classe `App`, e não ao elemento que disparou o evento.
        this.nodes.themeToggleButton.addEventListener('click', this.toggleTheme.bind(this));
        this.nodes.clearEditorButton.addEventListener('click', this.clearEditor.bind(this));
        this.nodes.clearResultsButton.addEventListener('click', this.clearResults.bind(this));
        this.nodes.runButton.addEventListener('click', this.validateCode.bind(this));
        this.nodes.formatButton.addEventListener('click', this.formatCode.bind(this));
        this.nodes.examplesButton.addEventListener('click', this.showExamplesPopup.bind(this));
        this.nodes.closePopupButton.addEventListener('click', this.hideExamplesPopup.bind(this));
        this.nodes.useExampleButton.addEventListener('click', this.useExample.bind(this));
        this.nodes.copyExampleButton.addEventListener('click', this.copyExample.bind(this));
        this.nodes.popupOverlay.addEventListener('click', this.hideExamplesPopup.bind(this));

        // Itera sobre todos os botões de aba e anexa um evento de clique a cada um.
        this.nodes.tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const mode = e.currentTarget.dataset.mode;
                this.switchInputMode(mode);
            });
        });

        // Eventos de Drag and Drop
        const dropZone = this.nodes.dropZone;
        dropZone.addEventListener('dragover', this.handleDragOver.bind(this));
        dropZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
        dropZone.addEventListener('drop', this.handleDrop.bind(this));

        this.nodes.fileInput.addEventListener('change', this.handleFileInputChange.bind(this));

        this.nodes.sidebarToggleButton.addEventListener('click', this.toggleSidebar.bind(this));

        this.nodes.fetchUrlButton.addEventListener('click', this.fetchUrlContent.bind(this));

        this.nodes.checkIndentation.addEventListener('change', this.handleSettingChange.bind(this));
        this.nodes.checkAccessibility.addEventListener('change', this.handleSettingChange.bind(this));
    }

    /**
     * @method handleCodeInput
     * Lida com a entrada de texto no editor de código, disparando a detecção de linguagem.
     */
    handleCodeInput() {
        // Pega o código atual do editor.
        const code = this.nodes.codeInput.value;
        // Chama o detector de linguagem.
        const { primary, secondary, unsupported } = detectLanguage(code);

        // Atualiza o estado da aplicação com os resultados da detecção.
        this.state.currentPrimaryLanguage = primary;
        this.state.currentSecondaryLanguages = secondary;
        this.state.currentUnsupportedLanguage = unsupported;

        // Atualiza a interface do usuário com base nos resultados.
        this._updateLanguageUI(primary);
        this._renderDetectionMessage(primary, secondary, unsupported);
    }

    /**
     * @private
     * @method _updateLanguageUI
     * Atualiza o ícone de linguagem ativo na barra lateral.
     * @param {string|null} detectedLang - A linguagem primária detectada ('html', 'css', 'javascript') ou null.
     */
    _updateLanguageUI(detectedLang) {
        // Itera sobre os ícones da barra lateral.
        this.nodes.langIcons.forEach(icon => {
            // Adiciona ou remove a classe 'active' se o `data-lang` do ícone corresponder à linguagem detectada.
            icon.classList.toggle('active', icon.dataset.lang === detectedLang);
        });
    }

    /**
     * @private
     * @method _renderDetectionMessage
     * Renderiza mensagens no painel de resultados com base na detecção de linguagem.
     * @param {string|null} primary - Linguagem primária.
     * @param {string[]} secondary - Linguagens secundárias.
     * @param {string|null} unsupported - Linguagem não suportada.
     */
    _renderDetectionMessage(primary, secondary, unsupported) {
        this.clearResults(); // Limpa o painel de resultados antes de adicionar nova mensagem.

        // Se uma linguagem não suportada for detectada, mostra um aviso.
        if (unsupported) {
            const langName = unsupported === 'desconhecida' ? 'desconhecida' : `<strong>${unsupported}</strong>`;
            this._renderMessage(`
                <div class="message-header"><strong>Linguagem Não Suportada</strong></div>
                <p>Detectamos código que parece ser ${langName}.</p>
                <p>No momento, nosso validador suporta oficialmente apenas HTML, CSS e JavaScript. A análise pode não ser precisa.</p>
            `, 'warning');
        // Se uma linguagem primária for detectada, informa o usuário.
        } else if (primary) {
            let message = `<p>Linguagem principal detectada: <strong>${primary.toUpperCase()}</strong>.</p>`;
            // Se houver linguagens secundárias, também as informa.
            if (secondary.length > 0) {
                message += `<p>Linguagens secundárias: ${secondary.map(s => `<strong>${s.toUpperCase()}</strong>`).join(', ')}.</p>`;
            }
            this._renderMessage(message, 'suggestion');
        // Se o editor estiver vazio, mostra uma mensagem inicial.
        } else {
            this._renderMessage('<p>Cole seu código para iniciar a detecção de linguagem.</p>', 'suggestion');
        }
    }

    /**
     * @private
     * @method _renderMessage
     * Renderiza uma mensagem genérica no painel de resultados.
     * @param {string} htmlContent - O conteúdo HTML da mensagem.
     * @param {'success'|'error'|'warning'|'suggestion'} type - O tipo da mensagem para estilização.
     */
    _renderMessage(htmlContent, type) {
        this.nodes.resultsBox.innerHTML = `
            <div class="result-item ${type}">
                ${htmlContent}
            </div>
        `;
    }

    /**
     * @method validateCode
     * Executa a validação do código com base na linguagem detectada.
     */
    validateCode() {
        const code = this.nodes.codeInput.value;
        const lang = this.state.currentPrimaryLanguage;
        const settings = this.state.settings;

        // Se nenhuma linguagem for detectada, exibe um erro.
        if (!lang) {
            this._renderMessage('<p>Não foi possível detectar a linguagem para validação.</p>', 'error');
            return;
        }

        let results = [];
        // Direciona o código para o validador correto com base na linguagem.
        if (lang === 'javascript') {
            // JSHINT está disponível globalmente a partir do script no index.html
            JSHINT(code);
            results = JSHINT.data()?.errors; // Usar optional chaining para segurança
        } else if (lang === 'html') {
            // Usa nosso validador customizado de HTML.
            results = validateHtml(code, settings);
        } else if (lang === 'css') {
            // Usa nosso validador customizado de CSS.
            results = validateCss(code, settings);
        } else {
            // Mensagem para linguagens detectadas mas sem validador implementado.
            this._renderMessage(`<p>A validação para <strong>${lang.toUpperCase()}</strong> ainda não foi implementada nesta nova estrutura.</p>`, 'suggestion');
            return;
        }
        // Renderiza os resultados da validação na interface.
        this._renderValidationResults(results, lang);
    }

    /**
     * @private
     * @method _renderValidationResults
     * Renderiza os resultados da validação do JSHINT no painel de resultados.
     * @param {Array|undefined} results - Um array de objetos de erro/aviso do JSHINT.
     * @param {string} lang - A linguagem validada.
     */
    _renderValidationResults(results, lang) {
        this.clearResults();

        // Se não houver resultados (erros/avisos), exibe uma mensagem de sucesso.
        if (!results || results.length === 0) {
            this._renderMessage(`<p>Ótimo trabalho! Nenhum problema encontrado no seu código ${lang.toUpperCase()}.</p>`, 'success');
            return;
        }

        // Mapeia cada item de resultado para um elemento HTML.
        const resultsHTML = results.map(item => {
            // Determina o tipo de mensagem (erro ou aviso) para aplicar a classe CSS correta.
            const type = (item.code && item.code.startsWith('W')) || item.type === 'warning' ? 'warning' : 'error';
            // Monta a informação da linha e coluna, se disponível.
            const lineInfo = item.line ? `<strong>[Linha ${item.line}${item.character ? `, Col ${item.character}` : ''}]</strong>` : '';
            return `
                <div class="result-item ${type}">
                    <p>${lineInfo} ${item.reason}</p>
                </div>
            `;
        }).join('');

        // Insere o HTML gerado no painel de resultados.
        this.nodes.resultsBox.innerHTML = resultsHTML;
    }

    /**
     * @method formatCode
     * Formata o código no editor usando Prettier.
     */
    formatCode() {
        const code = this.nodes.codeInput.value;
        const lang = this.state.currentPrimaryLanguage;

        const parserMap = {
            // Mapeia nossa detecção de linguagem para os nomes de parser que o Prettier entende.
            html: 'html',
            javascript: 'babel',
            css: 'css'
        };

        const parser = parserMap[lang];

        // Se a linguagem não for suportada pelo formatador, exibe uma mensagem.
        if (!parser) {
            this._renderMessage(`<p>A formatação não é suportada para a linguagem detectada (<strong>${lang || 'nenhuma'}</strong>).</p>`, 'warning');
            return;
        }

        // O bloco try...catch lida com possíveis erros de sintaxe que o Prettier não consegue formatar.
        try {
            // Prettier está disponível globalmente a partir do script no index.html
            const formattedCode = prettier.format(code, {
                parser: parser,
                plugins: window.prettierPlugins, // Use os plugins preparados no carregamento da página
                tabWidth: 4,
            });
            // Atualiza o editor com o código formatado.
            this.nodes.codeInput.value = formattedCode;
            this._renderMessage('<p>Código formatado com sucesso!</p>', 'success');
        } catch (error) {
            console.error('Erro ao formatar o código:', error);
            // Exibe uma mensagem de erro amigável na interface.
            this._renderMessage(`<p>Ocorreu um erro ao formatar o código. Verifique se há erros graves de sintaxe.</p><p><strong>Erro:</strong> ${error.message}</p>`, 'error');
        }
    }

    /**
     * @method clearEditor
     * Limpa o conteúdo do editor de código e os resultados.
     */
    clearEditor() {
        this.nodes.codeInput.value = '';
        this.handleCodeInput(); // Chama o handler para redefinir a UI (detecção, resultados, etc.).
    }

    /**
     * @method clearResults
     * Limpa o conteúdo do painel de resultados.
     */
    clearResults() {
        this.nodes.resultsBox.innerHTML = '';
    }

    /**
     * @method toggleTheme
     * Alterna o tema da aplicação entre claro e escuro.
     */
    toggleTheme() {
        const newTheme = this.state.theme === 'dark' ? 'light' : 'dark';
        document.body.dataset.theme = newTheme;
        this.state.theme = newTheme;
        localStorage.setItem('theme', newTheme);
    }

    /**
     * @method showExamplesPopup
     * Mostra o popup de exemplos e o preenche com as opções.
     */
    showExamplesPopup() {
        const examples = this.languageTips.getAllExamples();
        let contentHTML = '';

        for (const lang in examples) {
            contentHTML += `
                <div class="example-item" data-lang="${lang}">
                    <h4>${examples[lang].title}</h4>
                    <pre><code>${examples[lang].code.substring(0, 100)}...</code></pre>
                </div>
            `;
        }

        // Insere o HTML dos exemplos no popup.
        this.nodes.popupContent.innerHTML = contentHTML;
        // Torna o popup e o overlay visíveis.
        this.nodes.popupOverlay.classList.remove('hidden');
        this.nodes.examplesPopup.classList.add('visible');

        // Adicionar event listeners para os novos itens
        this.nodes.popupContent.querySelectorAll('.example-item').forEach(item => {
            item.addEventListener('click', (e) => {
                // Remove a seleção anterior
                this.nodes.popupContent.querySelector('.example-item.selected')?.classList.remove('selected');
                // Adiciona a seleção ao item clicado
                const selectedItem = e.currentTarget;
                selectedItem.classList.add('selected');
                // Armazena o código do exemplo selecionado
                const lang = selectedItem.dataset.lang;
                this.state.selectedExampleCode = this.languageTips.getExample(lang).code;
            });
        });
    }

    /**
     * @method hideExamplesPopup
     * Esconde o popup de exemplos.
     */
    hideExamplesPopup() {
        this.nodes.popupOverlay.classList.add('hidden');
        this.nodes.examplesPopup.classList.remove('visible');
        this.state.selectedExampleCode = ''; // Limpa a seleção
    }

    /**
     * @method useExample
     * Insere o código do exemplo selecionado no editor.
     */
    useExample() {
        if (this.state.selectedExampleCode) {
            this.nodes.codeInput.value = this.state.selectedExampleCode;
            this.hideExamplesPopup();
            this.handleCodeInput(); // Atualiza a detecção de linguagem e a UI
        }
    }

    /**
     * @method copyExample
     * Copia o código do exemplo selecionado para a área de transferência.
     */
    copyExample() {
        if (this.state.selectedExampleCode) {
            // Usa a API do Clipboard do navegador, que é assíncrona e retorna uma Promise.
            navigator.clipboard.writeText(this.state.selectedExampleCode).then(() => {
                // Feedback visual para o usuário de que a cópia foi bem-sucedida.
                const originalText = this.nodes.copyExampleButton.innerHTML;
                this.nodes.copyExampleButton.innerHTML = '<i class="fas fa-check"></i> Copiado!';
                // Restaura o texto original do botão após 2 segundos.
                setTimeout(() => {
                    this.nodes.copyExampleButton.innerHTML = originalText;
                }, 2000);
            }).catch(err => console.error('Falha ao copiar o código: ', err));
        }
    }

    /**
     * @method switchInputMode
     * Alterna entre os modos de entrada (Editor, Upload, URL, Configurações).
     * @param {string} mode - O modo para o qual alternar ('code', 'upload', 'url', 'settings').
     */
    switchInputMode(mode) {
        if (!mode || this.state.currentInputMode === mode) return;

        this.state.currentInputMode = mode;

        // Atualiza os botões das abas
        this.nodes.tabButtons.forEach(button => {
            button.classList.toggle('active', button.dataset.mode === mode);
        });

        // Atualiza os painéis de entrada
        this.nodes.inputPanels.forEach(panel => {
            panel.classList.toggle('active', panel.id === `input-mode-${mode}`);
        });
    }

    /**
     * @method handleDragOver
     * Lida com o evento de arrastar um arquivo sobre a drop zone.
     * @param {DragEvent} event
     */
    handleDragOver(event) {
        event.preventDefault();
        this.nodes.dropZone.classList.add('drag-over');
    }

    /**
     * @method handleDragLeave
     * Lida com o evento de um arquivo saindo da área da drop zone.
     * @param {DragEvent} event
     */
    handleDragLeave(event) {
        event.preventDefault();
        this.nodes.dropZone.classList.remove('drag-over');
    }

    /**
     * @method handleDrop
     * Lida com o evento de soltar um arquivo na drop zone.
     * @param {DragEvent} event
     */
    handleDrop(event) {
        event.preventDefault();
        this.nodes.dropZone.classList.remove('drag-over');
        const files = event.dataTransfer.files;
        // Processa apenas o primeiro arquivo se múltiplos forem soltos.
        if (files.length > 0) {
            this._handleFile(files[0]);
        }
    }

    /**
     * @method handleFileInputChange
     * Lida com a seleção de um arquivo através do input.
     * @param {Event} event
     */
    handleFileInputChange(event) {
        const files = event.target.files;
        if (files.length > 0) {
            this._handleFile(files[0]);
        }
    }

    /**
     * @private
     * @method _handleFile
     * Processa um arquivo, lê seu conteúdo e o insere no editor.
     * @param {File} file - O arquivo a ser processado.
     */
    _handleFile(file) {
        if (file) {
            // FileReader é uma API do navegador para ler arquivos de forma assíncrona.
            const reader = new FileReader();
            // O evento `onload` é disparado quando a leitura do arquivo é concluída.
            reader.onload = (e) => {
                this.nodes.codeInput.value = e.target.result;
                this.switchInputMode('code'); // Muda para a aba do editor para mostrar o conteúdo
                this.handleCodeInput(); // Dispara a detecção de linguagem
            };
            // Inicia a leitura do arquivo como texto.
            reader.readAsText(file);
        }
    }

    /**
     * @method toggleSidebar
     * Recolhe ou expande a barra lateral.
     */
    toggleSidebar() {
        this.nodes.sidebar.classList.toggle('collapsed');
        const isCollapsed = this.nodes.sidebar.classList.contains('collapsed');
        this.nodes.sidebarToggleButton.querySelector('i').className = isCollapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-left';
    }

    /**
     * @private
     * @method _showLoader
     * Mostra a tela de carregamento (spinner).
     */
    _showLoader() {
        this.nodes.loaderOverlay.classList.remove('hidden');
    }

    /**
     * @private
     * @method _hideLoader
     * Esconde a tela de carregamento.
     */
    _hideLoader() {
        this.nodes.loaderOverlay.classList.add('hidden');
    }

    /**
     * @method fetchUrlContent
     * Simula a busca do conteúdo de uma URL.
     */
    fetchUrlContent() {
        const url = this.nodes.urlInput.value.trim();
        if (!url) {
            this._renderMessage('<p>Por favor, insira uma URL válida.</p>', 'warning');
            this.switchInputMode('code');
            return;
        }

        this._showLoader();

        // --- Simulação de Fetch devido a restrições de CORS ---
        // Em um ambiente real, isso seria feito por um back-end (servidor proxy)
        // para evitar problemas de Cross-Origin.

        setTimeout(() => {
            if (url === 'https://example.com') {
                const exampleHtml = `<!DOCTYPE html>
<html>
<head>
    <title>Example Domain</title>
</head>
<body>
    <div>
        <h1>Example Domain</h1>
        <p>This domain is for use in illustrative examples in documents.</p>
    </div>
</body>
</html>`;
                this.nodes.codeInput.value = exampleHtml;
                this.handleCodeInput();
                this.switchInputMode('code');
            } else {
                this._renderMessage('<p><strong>Falha na Busca:</strong> Devido a restrições de segurança do navegador (CORS), apenas a URL <code>https://example.com</code> pode ser "buscada" nesta demonstração front-end.</p>', 'error');
                this.switchInputMode('code');
            }
            this._hideLoader();
        }, 1500); // Simula um atraso de rede
    }

    /**
     * @method handleSettingChange
     * Lida com a mudança de uma configuração no painel de configurações.
     * @param {Event} event
     */
    handleSettingChange(event) {
        const { id, checked } = event.target;
        if (this.state.settings.hasOwnProperty(id)) {
            this.state.settings[id] = checked;
            // Salva o objeto de configurações inteiro no localStorage.
            localStorage.setItem('validatorSettings', JSON.stringify(this.state.settings));
        }
    }
}

/**
 * @event DOMContentLoaded
 * @description Ponto de entrada da aplicação. Garante que o script só seja executado
 * após o carregamento completo do DOM (toda a estrutura HTML).
 * Garante que o DOM esteja carregado antes de instanciar a aplicação.
 */
document.addEventListener('DOMContentLoaded', () => {
    // Certifique-se de que JSHINT e Prettier estejam carregados antes de instanciar o App
    // Isso pode ser feito com um loader ou verificações mais robustas em um projeto maior.
    // Por enquanto, assumimos que os scripts no index.html já foram carregados.
    window.prettierPlugins = [
        window.prettierPlugins.html,
        window.prettierPlugins.babel,
        window.prettierPlugins.postcss
    ];
    new App();
});