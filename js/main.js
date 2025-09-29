// js/main.js

import { detectLanguage } from './languageDetector.js';
import { LanguageTips } from './LanguageTips.js';

class App {
    constructor() {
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

        // Instanciar classes de utilidade
        this.languageTips = new LanguageTips();

        this._initializeApp();
    }

    /**
     * Inicializa a aplicação: carrega configurações, anexa event listeners.
     */
    _initializeApp() {
        this._loadInitialSettings();
        this._bindEvents();
        console.log("Validador de Códigos inicializado.");
    }

    /**
     * Carrega as configurações iniciais da aplicação (ex: tema).
     */
    _loadInitialSettings() {
        document.body.dataset.theme = this.state.theme;

        // Carregar configurações salvas
        const savedSettings = JSON.parse(localStorage.getItem('validatorSettings'));
        if (savedSettings) {
            this.state.settings = savedSettings;
        }

        this.nodes.checkIndentation.checked = this.state.settings.checkIndentation;
        this.nodes.checkAccessibility.checked = this.state.settings.checkAccessibility;
    }

    /**
     * Anexa todos os event listeners aos elementos do DOM.
     */
    _bindEvents() {
        this.nodes.codeInput.addEventListener('input', this.handleCodeInput.bind(this));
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
     * Lida com a entrada de texto no editor de código, disparando a detecção de linguagem.
     */
    handleCodeInput() {
        const code = this.nodes.codeInput.value;
        const { primary, secondary, unsupported } = detectLanguage(code);

        this.state.currentPrimaryLanguage = primary;
        this.state.currentSecondaryLanguages = secondary;
        this.state.currentUnsupportedLanguage = unsupported;

        this._updateLanguageUI(primary);
        this._renderDetectionMessage(primary, secondary, unsupported);
    }

    /**
     * Atualiza o ícone de linguagem ativo na barra lateral.
     * @param {string|null} detectedLang - A linguagem primária detectada ('html', 'css', 'javascript') ou null.
     */
    _updateLanguageUI(detectedLang) {
        this.nodes.langIcons.forEach(icon => {
            icon.classList.toggle('active', icon.dataset.lang === detectedLang);
        });
    }

    /**
     * Renderiza mensagens no painel de resultados com base na detecção de linguagem.
     * @param {string|null} primary - Linguagem primária.
     * @param {string[]} secondary - Linguagens secundárias.
     * @param {string|null} unsupported - Linguagem não suportada.
     */
    _renderDetectionMessage(primary, secondary, unsupported) {
        this.clearResults(); // Limpa mensagens anteriores

        if (unsupported) {
            const langName = unsupported === 'desconhecida' ? 'desconhecida' : `<strong>${unsupported}</strong>`;
            this._renderMessage(`
                <div class="message-header"><strong>Linguagem Não Suportada</strong></div>
                <p>Detectamos código que parece ser ${langName}.</p>
                <p>No momento, nosso validador suporta oficialmente apenas HTML, CSS e JavaScript. A análise pode não ser precisa.</p>
            `, 'warning');
        } else if (primary) {
            let message = `<p>Linguagem principal detectada: <strong>${primary.toUpperCase()}</strong>.</p>`;
            if (secondary.length > 0) {
                message += `<p>Linguagens secundárias: ${secondary.map(s => `<strong>${s.toUpperCase()}</strong>`).join(', ')}.</p>`;
            }
            this._renderMessage(message, 'suggestion');
        } else {
            this._renderMessage('<p>Cole seu código para iniciar a detecção de linguagem.</p>', 'suggestion');
        }
    }

    /**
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
     * Executa a validação do código com base na linguagem detectada.
     */
    validateCode() {
        const code = this.nodes.codeInput.value;
        const lang = this.state.currentPrimaryLanguage;

        if (!lang) {
            this._renderMessage('<p>Não foi possível detectar a linguagem para validação.</p>', 'error');
            return;
        }

        if (lang === 'javascript') {
            // JSHINT está disponível globalmente a partir do script no index.html
            JSHINT(code);
            const results = JSHINT.data()?.errors; // Usar optional chaining para segurança
            this._renderValidationResults(results, lang);
        } else {
            // Placeholder para validadores de HTML e CSS
            this._renderMessage(`<p>A validação para <strong>${lang.toUpperCase()}</strong> ainda não foi implementada nesta nova estrutura.</p>`, 'suggestion');
        }
    }

    /**
     * Renderiza os resultados da validação do JSHINT no painel de resultados.
     * @param {Array|undefined} results - Um array de objetos de erro/aviso do JSHINT.
     * @param {string} lang - A linguagem validada.
     */
    _renderValidationResults(results, lang) {
        this.clearResults();

        if (!results || results.length === 0) {
            this._renderMessage('<p>Ótimo trabalho! Nenhum problema encontrado no seu código JavaScript.</p>', 'success');
            return;
        }

        const resultsHTML = results.map(item => {
            // JSHINT usa 'W' para warnings e 'E' para errors.
            const type = item.code && item.code.startsWith('W') ? 'warning' : 'error';
            return `
                <div class="result-item ${type}">
                    <p><strong>[Linha ${item.line}, Col ${item.character}]</strong> ${item.reason}</p>
                </div>
            `;
        }).join('');

        this.nodes.resultsBox.innerHTML = resultsHTML;
    }

    /**
     * Formata o código no editor usando Prettier.
     */
    formatCode() {
        const code = this.nodes.codeInput.value;
        const lang = this.state.currentPrimaryLanguage;

        const parserMap = {
            html: 'html',
            javascript: 'babel',
            css: 'css'
        };

        const parser = parserMap[lang];

        if (!parser) {
            this._renderMessage(`<p>A formatação não é suportada para a linguagem detectada (<strong>${lang || 'nenhuma'}</strong>).</p>`, 'warning');
            return;
        }

        try {
            // Prettier está disponível globalmente a partir do script no index.html
            const formattedCode = prettier.format(code, {
                parser: parser,
                plugins: window.prettierPlugins, // Use os plugins preparados no carregamento da página
                tabWidth: 4,
            });
            this.nodes.codeInput.value = formattedCode;
            this._renderMessage('<p>Código formatado com sucesso!</p>', 'success');
        } catch (error) {
            console.error('Erro ao formatar o código:', error);
            this._renderMessage(`<p>Ocorreu um erro ao formatar o código. Verifique se há erros graves de sintaxe.</p><p><strong>Erro:</strong> ${error.message}</p>`, 'error');
        }
    }

    /**
     * Limpa o conteúdo do editor de código e os resultados.
     */
    clearEditor() {
        this.nodes.codeInput.value = '';
        this.handleCodeInput(); // Re-detecta (resultará em mensagem inicial)
    }

    /**
     * Limpa o conteúdo do painel de resultados.
     */
    clearResults() {
        this.nodes.resultsBox.innerHTML = '';
    }

    /**
     * Alterna o tema da aplicação entre claro e escuro.
     */
    toggleTheme() {
        const newTheme = this.state.theme === 'dark' ? 'light' : 'dark';
        document.body.dataset.theme = newTheme;
        this.state.theme = newTheme;
        localStorage.setItem('theme', newTheme);
    }

    /**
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

        this.nodes.popupContent.innerHTML = contentHTML;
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
     * Esconde o popup de exemplos.
     */
    hideExamplesPopup() {
        this.nodes.popupOverlay.classList.add('hidden');
        this.nodes.examplesPopup.classList.remove('visible');
        this.state.selectedExampleCode = ''; // Limpa a seleção
    }

    /**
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
     * Copia o código do exemplo selecionado para a área de transferência.
     */
    copyExample() {
        if (this.state.selectedExampleCode) {
            navigator.clipboard.writeText(this.state.selectedExampleCode).then(() => {
                const originalText = this.nodes.copyExampleButton.innerHTML;
                this.nodes.copyExampleButton.innerHTML = '<i class="fas fa-check"></i> Copiado!';
                setTimeout(() => {
                    this.nodes.copyExampleButton.innerHTML = originalText;
                }, 2000);
            }).catch(err => console.error('Falha ao copiar o código: ', err));
        }
    }

    /**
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
     * Lida com o evento de arrastar um arquivo sobre a drop zone.
     * @param {DragEvent} event
     */
    handleDragOver(event) {
        event.preventDefault();
        this.nodes.dropZone.classList.add('drag-over');
    }

    /**
     * Lida com o evento de um arquivo saindo da área da drop zone.
     * @param {DragEvent} event
     */
    handleDragLeave(event) {
        event.preventDefault();
        this.nodes.dropZone.classList.remove('drag-over');
    }

    /**
     * Lida com o evento de soltar um arquivo na drop zone.
     * @param {DragEvent} event
     */
    handleDrop(event) {
        event.preventDefault();
        this.nodes.dropZone.classList.remove('drag-over');
        const files = event.dataTransfer.files;
        if (files.length > 0) {
            this._handleFile(files[0]);
        }
    }

    /**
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
     * Processa um arquivo, lê seu conteúdo e o insere no editor.
     * @param {File} file - O arquivo a ser processado.
     */
    _handleFile(file) {
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.nodes.codeInput.value = e.target.result;
                this.switchInputMode('code'); // Muda para a aba do editor para mostrar o conteúdo
                this.handleCodeInput(); // Dispara a detecção de linguagem
            };
            reader.readAsText(file);
        }
    }

    /**
     * Recolhe ou expande a barra lateral.
     */
    toggleSidebar() {
        this.nodes.sidebar.classList.toggle('collapsed');
        const isCollapsed = this.nodes.sidebar.classList.contains('collapsed');
        this.nodes.sidebarToggleButton.querySelector('i').className = isCollapsed ? 'fas fa-chevron-right' : 'fas fa-chevron-left';
    }

    /**
     * Mostra a tela de carregamento (spinner).
     */
    _showLoader() {
        this.nodes.loaderOverlay.classList.remove('hidden');
    }

    /**
     * Esconde a tela de carregamento.
     */
    _hideLoader() {
        this.nodes.loaderOverlay.classList.add('hidden');
    }

    /**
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
        // Em um ambiente real, isso seria feito por um back-end (proxy)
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
     * Lida com a mudança de uma configuração no painel de configurações.
     * @param {Event} event
     */
    handleSettingChange(event) {
        const { id, checked } = event.target;
        if (this.state.settings.hasOwnProperty(id)) {
            this.state.settings[id] = checked;
            localStorage.setItem('validatorSettings', JSON.stringify(this.state.settings));
        }
    }
}

/**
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