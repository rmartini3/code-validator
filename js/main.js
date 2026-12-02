const { detectLanguage, LanguageTips, validateHtml, validateCss } = globalThis.CodeValidator;

const MAX_CODE_LENGTH = 1024 * 1024;

class App {
    constructor() {
        this.nodes = {
            codeInput: document.getElementById('codeInput'),
            runButton: document.getElementById('runButton'),
            clearEditorButton: document.getElementById('clearEditorButton'), // Botão "Limpar" do editor
            clearResultsButton: document.getElementById('clearButton'),     // Botão "Limpar Resultados"
            formatButton: document.getElementById('formatButton'),
            themeToggleButton: document.getElementById('themeToggle'),
            helpButton: document.getElementById('helpButton'),
            helpDialog: document.getElementById('helpDialog'),
            closeHelpButton: document.getElementById('closeHelp'),
            closeHelpFooterButton: document.getElementById('closeHelpFooter'),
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
            manualPrimaryLanguage: null,
            theme: this._readStorage('theme') || 'dark',
            selectedExampleCode: '',
            currentInputMode: 'code',
            returnFocusTo: null,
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
        this._updateThemeButton();

        try {
            const savedSettings = JSON.parse(this._readStorage('validatorSettings') || 'null');
            if (savedSettings && typeof savedSettings === 'object') {
                this.state.settings = {
                    checkIndentation: savedSettings.checkIndentation !== false,
                    checkAccessibility: savedSettings.checkAccessibility !== false,
                };
            }
        } catch (error) {
            console.warn('As configurações salvas não puderam ser lidas.', error);
        }

        this.nodes.checkIndentation.checked = this.state.settings.checkIndentation;
        this.nodes.checkAccessibility.checked = this.state.settings.checkAccessibility;
        this.languageTips.getAllExamples().forEach(example => {
            const option = document.createElement('option');
            option.value = example.id;
            option.textContent = example.title;
            this.nodes.playbookSelect.append(option);
        });
    }

    /**
     * Anexa todos os event listeners aos elementos do DOM.
     */
    _bindEvents() {
        this.nodes.codeInput.addEventListener('input', () => this.handleCodeInput({ resetManualOnConflict: true }));
        this.nodes.langIcons.forEach(icon => {
            icon.addEventListener('click', () => this.selectLanguage(icon.dataset.lang));
        });
        this.nodes.themeToggleButton.addEventListener('click', this.toggleTheme.bind(this));
        this.nodes.helpButton.addEventListener('click', () => this.nodes.helpDialog.showModal());
        this.nodes.closeHelpButton.addEventListener('click', () => this.nodes.helpDialog.close());
        this.nodes.closeHelpFooterButton.addEventListener('click', () => this.nodes.helpDialog.close());
        this.nodes.helpDialog.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                this.nodes.helpDialog.close();
            }
        });
        this.nodes.clearEditorButton.addEventListener('click', this.clearEditor.bind(this));
        this.nodes.clearResultsButton.addEventListener('click', this.clearResults.bind(this));
        this.nodes.runButton.addEventListener('click', this.validateCode.bind(this));
        this.nodes.formatButton.addEventListener('click', this.formatCode.bind(this));
        this.nodes.examplesButton.addEventListener('click', this.showExamplesPopup.bind(this));
        this.nodes.closePopupButton.addEventListener('click', this.hideExamplesPopup.bind(this));
        this.nodes.useExampleButton.addEventListener('click', this.useExample.bind(this));
        this.nodes.copyExampleButton.addEventListener('click', this.copyExample.bind(this));
        this.nodes.popupOverlay.addEventListener('click', this.hideExamplesPopup.bind(this));
        this.nodes.examplesPopup.addEventListener('keydown', this.handlePopupKeydown.bind(this));

        this.nodes.tabButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const mode = e.currentTarget.dataset.mode;
                this.switchInputMode(mode);
            });
            button.addEventListener('keydown', this.handleTabKeydown.bind(this));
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
        this.nodes.playbookSelect.addEventListener('change', this.loadPlaybook.bind(this));
    }

    /**
     * Lida com a entrada de texto no editor de código, disparando a detecção de linguagem.
     */
    handleCodeInput({ resetManualOnConflict = false } = {}) {
        const code = this.nodes.codeInput.value;
        if (code.length > MAX_CODE_LENGTH) {
            this.state.currentPrimaryLanguage = null;
            this.state.currentSecondaryLanguages = [];
            this.state.currentUnsupportedLanguage = null;
            this._updateLanguageUI(null);
            this._renderMessage('O código excede o limite de 1.048.576 caracteres para análise local.', 'warning');
            return;
        }
        const detection = detectLanguage(code);
        const hasUnsupportedLanguage = detection.unsupported && detection.unsupported !== 'desconhecida';
        if (
            resetManualOnConflict &&
            this.state.manualPrimaryLanguage &&
            (hasUnsupportedLanguage ||
                (detection.primary && detection.primary !== this.state.manualPrimaryLanguage))
        ) {
            this.state.manualPrimaryLanguage = null;
        }
        const detectedLanguages = detection.primary ? [detection.primary, ...detection.secondary] : [];
        const primary = this.state.manualPrimaryLanguage || detection.primary;
        const secondary = detectedLanguages.filter(language => language !== primary);
        const unsupported = this.state.manualPrimaryLanguage ? null : detection.unsupported;

        this.state.currentPrimaryLanguage = primary;
        this.state.currentSecondaryLanguages = secondary;
        this.state.currentUnsupportedLanguage = unsupported;

        this._updateLanguageUI(primary, detectedLanguages);
        this._renderDetectionMessage(primary, secondary, unsupported, Boolean(this.state.manualPrimaryLanguage));
    }

    selectLanguage(language) {
        this.state.manualPrimaryLanguage = language;
        this.handleCodeInput();
    }

    /**
     * Atualiza o ícone de linguagem ativo na barra lateral.
     * @param {string|null} selectedLanguage - A linguagem principal selecionada ou null.
     * @param {string[]} detectedLanguages - Todas as linguagens encontradas automaticamente.
     */
    _updateLanguageUI(selectedLanguage, detectedLanguages = []) {
        const languageNames = { html: 'HTML', css: 'CSS', javascript: 'JavaScript' };
        this.nodes.langIcons.forEach(icon => {
            const language = icon.dataset.lang;
            const isSelected = language === selectedLanguage;
            const isDetected = detectedLanguages.includes(language);
            icon.classList.toggle('active', isSelected);
            icon.classList.toggle('detected', isDetected);
            icon.setAttribute('aria-pressed', String(isSelected));
            icon.setAttribute(
                'aria-label',
                `Selecionar ${languageNames[language]}${isDetected ? '; linguagem detectada automaticamente' : ''}`
            );
            icon.title = isDetected
                ? `${languageNames[language]} detectada automaticamente no código`
                : `Selecionar ${languageNames[language]}`;
        });
    }

    /**
     * Renderiza mensagens no painel de resultados com base na detecção de linguagem.
     * @param {string|null} primary - Linguagem primária.
     * @param {string[]} secondary - Outras linguagens detectadas automaticamente.
     * @param {string|null} unsupported - Linguagem não suportada.
     * @param {boolean} manuallySelected - Indica se a linguagem principal foi escolhida manualmente.
     */
    _renderDetectionMessage(primary, secondary, unsupported, manuallySelected = false) {
        this.clearResults(); // Limpa mensagens anteriores

        if (unsupported) {
            this._renderMessage(
                `Linguagem não suportada: ${unsupported}. O validador analisa HTML, CSS e JavaScript.`,
                'warning'
            );
        } else if (primary) {
            let message = manuallySelected
                ? `Linguagem selecionada manualmente: ${primary.toUpperCase()}.`
                : `Linguagem principal detectada: ${primary.toUpperCase()}.`;
            if (secondary.length > 0) {
                message += manuallySelected
                    ? ` Outras linguagens detectadas automaticamente: ${secondary.map(s => s.toUpperCase()).join(', ')}.`
                    : ` Linguagens secundárias: ${secondary.map(s => s.toUpperCase()).join(', ')}.`;
            }
            this._renderMessage(message, 'suggestion');
        } else {
            this._renderMessage('Cole seu código para iniciar a detecção de linguagem.', 'suggestion');
        }
    }

    /**
     * Renderiza uma mensagem genérica no painel de resultados.
     * @param {string} message - Texto simples exibido sem interpretar HTML.
     * @param {'success'|'error'|'warning'|'suggestion'} type - O tipo da mensagem para estilização.
     */
    _renderMessage(message, type) {
        this.nodes.resultsBox.replaceChildren();
        const item = document.createElement('div');
        const text = document.createElement('p');
        item.className = `result-item ${type}`;
        text.textContent = message;
        item.append(text);
        this.nodes.resultsBox.append(item);
    }

    /**
     * Executa a validação do código com base na linguagem detectada.
     */
    validateCode() {
        const input = this.nodes.codeInput;
        const fullCode = input.value;
        const selectionStart = input.selectionStart;
        const selectionEnd = input.selectionEnd;
        const hasSelection = selectionEnd > selectionStart;
        const code = hasSelection ? fullCode.slice(selectionStart, selectionEnd) : fullCode;

        if (!code.trim()) {
            this._renderMessage('Cole o código ou selecione um trecho para validar.', 'warning');
            return;
        }

        const detection = detectLanguage(code);
        const blocks = globalThis.CodeValidator.getValidationBlocks(code, detection);
        if (!hasSelection && this.state.manualPrimaryLanguage && blocks.length === 1 && blocks[0].kind === 'source') {
            blocks[0].language = this.state.manualPrimaryLanguage;
            blocks[0].label = `Código ${this.state.manualPrimaryLanguage.toUpperCase()} selecionado manualmente`;
        }
        if (!blocks.length && this.state.manualPrimaryLanguage) {
            blocks.push({
                language: this.state.manualPrimaryLanguage,
                kind: 'manual',
                label: 'Trecho selecionado manualmente',
                code,
                startLine: 1,
                startColumn: 1,
            });
        }
        if (!blocks.length) {
            const unsupported = detection.unsupported && detection.unsupported !== 'desconhecida';
            this._renderMessage(
                unsupported
                    ? `Linguagem não suportada: ${detection.unsupported}. O validador analisa HTML, CSS e JavaScript.`
                    : 'Não foi possível detectar uma linguagem suportada no código ou trecho selecionado.',
                'warning'
            );
            return;
        }

        const prefix = fullCode.slice(0, hasSelection ? selectionStart : 0);
        const baseLine = prefix.split('\n').length;
        const baseColumn = (hasSelection ? selectionStart : 0) - prefix.lastIndexOf('\n');
        const results = [];

        for (const block of blocks) {
            let blockResults = [];
            let wrapperLines = 0;

            if (block.language === 'javascript') {
                if (typeof JSHINT !== 'function') {
                    this._renderMessage('O validador JavaScript não foi carregado. Verifique os arquivos da pasta vendor.', 'error');
                    return;
                }
                const isInlineHandler = block.kind === 'inline-javascript';
                const javascript = isInlineHandler
                    ? `function inlineHandler(event) {\n${block.code}\n}`
                    : block.code;
                wrapperLines = isInlineHandler ? 1 : 0;
                JSHINT(javascript, { esversion: 11 });
                blockResults = JSHINT.data()?.errors?.filter(Boolean) || [];
            } else if (block.language === 'html') {
                blockResults = validateHtml(block.code, this.state.settings);
            } else if (block.language === 'css') {
                blockResults = validateCss(block.code, this.state.settings);
            }

            blockResults.forEach(result => {
                const sourceLine = Math.max(1, (result.line || 1) - wrapperLines);
                const columnOffset = sourceLine === 1
                    ? block.startColumn - 1 + (block.startLine === 1 ? baseColumn - 1 : 0)
                    : 0;
                results.push({
                    ...result,
                    language: block.language,
                    blockLabel: hasSelection ? `Trecho selecionado · ${block.label}` : block.label,
                    line: baseLine + block.startLine + sourceLine - 2,
                    character: (result.character || 1) + columnOffset,
                });
            });
        }

        if (results.length) {
            this._renderValidationResults(results);
            return;
        }

        const languageNames = { html: 'HTML', css: 'CSS', javascript: 'JavaScript' };
        const languages = [...new Set(blocks.map(block => languageNames[block.language]))].join(', ');
        const endLine = baseLine + code.split('\n').length - 1;
        const scope = hasSelection
            ? `trecho selecionado (linhas ${baseLine}–${endLine})`
            : 'código completo';
        this._renderMessage(
            `Nenhum problema encontrado nas verificações disponíveis para ${languages}. Escopo: ${scope}.`,
            'success'
        );
    }

    /**
     * Renderiza resultados locais de validação sem interpretar mensagens como HTML.
     * @param {Array} results - Problemas das linguagens e blocos validados.
     */
    _renderValidationResults(results) {
        this.clearResults();
        results.forEach(item => {
            const type = item.type || (item.code && item.code.startsWith('W') ? 'warning' : 'error');
            const result = document.createElement('div');
            const paragraph = document.createElement('p');
            const location = document.createElement('strong');
            result.className = `result-item ${type}`;
            location.textContent = `[${item.language.toUpperCase()} · ${item.blockLabel} · Linha ${item.line || 1}, Col ${item.character || 1}] `;
            paragraph.append(location, document.createTextNode(item.reason || 'Problema identificado.'));
            result.append(paragraph);
            this.nodes.resultsBox.append(result);
        });
    }

    /**
     * Formata o código no editor usando Prettier.
     */
    async formatCode() {
        const code = this.nodes.codeInput.value;
        const lang = this.state.currentPrimaryLanguage;

        const parserMap = {
            html: 'html',
            javascript: 'babel',
            css: 'css'
        };

        const parser = parserMap[lang];

        if (!parser) {
            this._renderMessage(`A formatação não é suportada para a linguagem detectada (${lang || 'nenhuma'}).`, 'warning');
            return;
        }

        if (typeof prettier === 'undefined' || !window.prettierPlugins?.length) {
            this._renderMessage('O formatador local não foi carregado. Verifique os arquivos da pasta vendor.', 'error');
            return;
        }

        try {
            const formattedCode = await prettier.format(code, {
                parser: parser,
                plugins: window.prettierPlugins,
                tabWidth: 4,
            });
            this.nodes.codeInput.value = formattedCode;
            this.handleCodeInput();
            this._renderMessage('Código formatado com sucesso.', 'success');
        } catch (error) {
            console.error('Erro ao formatar o código:', error);
            this._renderMessage(`Não foi possível formatar o código. ${error.message || 'Verifique a sintaxe.'}`, 'error');
        }
    }

    /**
     * Limpa o conteúdo do editor de código e os resultados.
     */
    clearEditor() {
        this.nodes.codeInput.value = '';
        this.state.manualPrimaryLanguage = null;
        this.handleCodeInput(); // Re-detecta (resultará em mensagem inicial)
    }

    /**
     * Limpa o conteúdo do painel de resultados.
     */
    clearResults() {
        this.nodes.resultsBox.replaceChildren();
    }

    /**
     * Alterna o tema da aplicação entre claro e escuro.
     */
    toggleTheme() {
        const newTheme = this.state.theme === 'dark' ? 'light' : 'dark';
        document.body.dataset.theme = newTheme;
        this.state.theme = newTheme;
        this._updateThemeButton();
        this._writeStorage('theme', newTheme);
    }

    _updateThemeButton() {
        const nextTheme = this.state.theme === 'dark' ? 'claro' : 'escuro';
        this.nodes.themeToggleButton.setAttribute('aria-label', `Mudar para tema ${nextTheme}`);
    }

    _readStorage(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            console.warn(`Não foi possível acessar o armazenamento local (${key}).`, error);
            return null;
        }
    }

    _writeStorage(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            console.warn(`Não foi possível salvar no armazenamento local (${key}).`, error);
        }
    }

    /**
     * Mostra o popup de exemplos e o preenche com as opções.
     */
    showExamplesPopup() {
        const examples = this.languageTips.getAllExamples();
        const languageNames = { html: 'HTML', css: 'CSS', javascript: 'JavaScript' };
        this.state.returnFocusTo = document.activeElement;
        this.nodes.popupContent.replaceChildren();

        for (const language of ['html', 'css', 'javascript']) {
            const group = document.createElement('section');
            const heading = document.createElement('h4');
            group.className = 'example-group';
            heading.className = 'example-group-heading';
            heading.textContent = languageNames[language];
            group.append(heading);

            examples.filter(example => example.language === language).forEach(example => {
                const item = document.createElement('button');
                const title = document.createElement('span');
                const description = document.createElement('span');
                const preview = document.createElement('code');
                item.type = 'button';
                item.className = 'example-item';
                item.dataset.exampleId = example.id;
                item.setAttribute('aria-pressed', 'false');
                title.className = 'example-title';
                title.textContent = example.title;
                description.className = 'example-description';
                description.textContent = example.description;
                preview.textContent = `${example.code.substring(0, 150)}...`;
                item.append(title, description, preview);
                group.append(item);
            });

            this.nodes.popupContent.append(group);
        }

        this.nodes.popupOverlay.classList.remove('hidden');
        this.nodes.examplesPopup.hidden = false;
        this.nodes.examplesPopup.classList.add('visible');
        this.nodes.examplesPopup.setAttribute('aria-hidden', 'false');
        this.nodes.closePopupButton.focus();

        // Adicionar event listeners para os novos itens
        this.nodes.popupContent.querySelectorAll('.example-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const previousSelection = this.nodes.popupContent.querySelector('.example-item.selected');
                previousSelection?.classList.remove('selected');
                previousSelection?.setAttribute('aria-pressed', 'false');
                const selectedItem = e.currentTarget;
                selectedItem.classList.add('selected');
                selectedItem.setAttribute('aria-pressed', 'true');
                const example = this.languageTips.getExample(selectedItem.dataset.exampleId);
                this.state.selectedExampleCode = example.code;
            });
        });
    }

    /**
     * Esconde o popup de exemplos.
     */
    hideExamplesPopup() {
        this.nodes.popupOverlay.classList.add('hidden');
        this.nodes.examplesPopup.classList.remove('visible');
        this.nodes.examplesPopup.hidden = true;
        this.nodes.examplesPopup.setAttribute('aria-hidden', 'true');
        this.state.selectedExampleCode = '';
        if (this.state.returnFocusTo instanceof HTMLElement) {
            this.state.returnFocusTo.focus();
        }
    }

    handlePopupKeydown(event) {
        if (event.key === 'Escape') {
            this.hideExamplesPopup();
            return;
        }

        if (event.key !== 'Tab') return;
        const focusable = [...this.nodes.examplesPopup.querySelectorAll('button:not(:disabled)')];
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }

    handleTabKeydown(event) {
        const buttons = [...this.nodes.tabButtons];
        const currentIndex = buttons.indexOf(event.currentTarget);
        let nextIndex;
        if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % buttons.length;
        else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = buttons.length - 1;
        else return;
        event.preventDefault();
        buttons[nextIndex].focus();
        this.switchInputMode(buttons[nextIndex].dataset.mode);
    }

    /**
     * Insere o código do exemplo selecionado no editor.
     */
    useExample() {
        if (this.state.selectedExampleCode) {
            this.nodes.codeInput.value = this.state.selectedExampleCode;
            this.state.manualPrimaryLanguage = null;
            this.hideExamplesPopup();
            this.handleCodeInput(); // Atualiza a detecção de linguagem e a UI
        }
    }

    loadPlaybook(event) {
        const example = this.languageTips.getExample(event.currentTarget.value);
        if (!example) return;
        this.nodes.codeInput.value = example.code;
        this.state.manualPrimaryLanguage = null;
        this.switchInputMode('code');
        this.handleCodeInput();
    }

    /**
     * Copia o código do exemplo selecionado para a área de transferência.
     */
    copyExample() {
        if (this.state.selectedExampleCode) {
            if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
                this._renderMessage('A cópia não está disponível neste contexto do navegador.', 'warning');
                return;
            }
            navigator.clipboard.writeText(this.state.selectedExampleCode).then(() => {
                const originalText = this.nodes.copyExampleButton.textContent;
                this.nodes.copyExampleButton.textContent = 'Copiado!';
                setTimeout(() => {
                    this.nodes.copyExampleButton.textContent = originalText;
                }, 2000);
            }).catch(error => {
                console.error('Falha ao copiar o código: ', error);
                this._renderMessage('Não foi possível copiar o exemplo. Verifique a permissão da área de transferência.', 'error');
            });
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
            button.setAttribute('aria-selected', String(button.dataset.mode === mode));
            button.tabIndex = button.dataset.mode === mode ? 0 : -1;
        });

        // Atualiza os painéis de entrada
        this.nodes.inputPanels.forEach(panel => {
            panel.classList.toggle('active', panel.id === `input-mode-${mode}`);
            panel.setAttribute('aria-hidden', String(panel.id !== `input-mode-${mode}`));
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
        const input = event.currentTarget;
        const files = input.files;
        if (files.length > 0) {
            this._handleFile(files[0]);
        }
        input.value = '';
    }

    /**
     * Processa um arquivo, lê seu conteúdo e o insere no editor.
     * @param {File} file - O arquivo a ser processado.
     */
    _handleFile(file) {
        if (!file) return;
        if (!/\.(html?|css|m?js|txt)$/i.test(file.name)) {
            this._renderMessage('Tipo de arquivo não suportado. Selecione HTML, CSS, JavaScript ou texto puro.', 'warning');
            return;
        }
        if (file.size > 1024 * 1024) {
            this._renderMessage('O arquivo excede o limite de 1 MB.', 'warning');
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result !== 'string') {
                this._renderMessage('Não foi possível ler o conteúdo do arquivo como texto.', 'error');
                return;
            }
            this.nodes.codeInput.value = reader.result;
            this.state.manualPrimaryLanguage = null;
            this.switchInputMode('code');
            this.handleCodeInput();
        };
        reader.onerror = () => this._renderMessage('Falha ao ler o arquivo selecionado.', 'error');
        reader.readAsText(file);
    }

    /**
     * Recolhe ou expande a barra lateral.
     */
    toggleSidebar() {
        this.nodes.sidebar.classList.toggle('collapsed');
        const isCollapsed = this.nodes.sidebar.classList.contains('collapsed');
        this.nodes.sidebarToggleButton.querySelector('#sidebarToggleIcon').setAttribute(
            'd',
            isCollapsed ? 'm9 18 6-6-6-6' : 'm15 18-6-6 6-6'
        );
        this.nodes.sidebarToggleButton.setAttribute(
            'aria-label',
            isCollapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'
        );
        this.nodes.sidebarToggleButton.setAttribute('aria-expanded', String(!isCollapsed));
    }

    async fetchUrlContent() {
        if (window.location.protocol === 'file:') {
            this._renderMessage(
                'O carregamento por URL não funciona ao abrir o arquivo diretamente. Use o editor ou carregue um arquivo local; para usar URL, acesse a versão publicada em HTTPS ou uma instância servida em localhost.',
                'warning'
            );
            return;
        }

        const value = this.nodes.urlInput.value.trim();
        if (!value) {
            this._renderMessage('Informe o endereço de uma página HTML deste domínio.', 'warning');
            return;
        }

        let target;
        try {
            target = new URL(value, window.location.href);
        } catch {
            this._renderMessage('O endereço informado não é uma URL válida.', 'warning');
            return;
        }

        const isLocalHost = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
        const isHtmlPage = target.pathname === '/' || /\.html?$/i.test(target.pathname);
        if (
            target.origin !== window.location.origin ||
            !isHtmlPage ||
            target.search ||
            target.hash ||
            target.username ||
            target.password
        ) {
            this._renderMessage(
                'Por segurança, só são aceitas páginas HTML deste mesmo domínio, sem parâmetros ou redirecionamentos. Para outro site, cole o código-fonte ou carregue um arquivo.',
                'warning'
            );
            return;
        }

        if (window.location.protocol !== 'https:' && !isLocalHost) {
            this._renderMessage('O carregamento por URL exige HTTPS. O editor e o upload local continuam disponíveis.', 'warning');
            return;
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        try {
            const response = await fetch(target.href, {
                method: 'GET',
                mode: 'same-origin',
                credentials: 'same-origin',
                redirect: 'error',
                headers: { Accept: 'text/html' },
                signal: controller.signal,
            });

            if (!response.ok) {
                throw new Error(`O servidor respondeu com status ${response.status}.`);
            }

            const contentType = response.headers.get('content-type') || '';
            if (!contentType.toLowerCase().includes('text/html')) {
                throw new Error('O endereço não retornou um documento HTML.');
            }

            const source = await this._readResponseTextLimited(response);
            this.nodes.codeInput.value = source;
            this.state.manualPrimaryLanguage = null;
            this.switchInputMode('code');
            this.handleCodeInput();
        } catch (error) {
            console.warn('Não foi possível carregar o código-fonte pela URL.', error);
            const message = error?.name === 'AbortError'
                ? 'A leitura da página excedeu o tempo limite de 8 segundos.'
                : error?.message || 'Ocorreu uma falha inesperada durante a leitura.';
            this._renderMessage(`Não foi possível carregar a fonte HTML. ${message}`, 'error');
        } finally {
            clearTimeout(timeout);
        }
    }

    async _readResponseTextLimited(response) {
        const declaredLength = Number(response.headers.get('content-length'));
        if (declaredLength > MAX_CODE_LENGTH) {
            throw new Error('A página excede o limite de 1 MB.');
        }

        const reader = response.body?.getReader();
        if (!reader) {
            throw new Error('O navegador não oferece suporte à leitura limitada da resposta.');
        }

        const decoder = new TextDecoder();
        const chunks = [];
        let bytesRead = 0;
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            bytesRead += value.byteLength;
            if (bytesRead > MAX_CODE_LENGTH) {
                await reader.cancel();
                throw new Error('A página excede o limite de 1 MB.');
            }
            chunks.push(decoder.decode(value, { stream: true }));
        }
        chunks.push(decoder.decode());
        return chunks.join('');
    }

    /**
     * Lida com a mudança de uma configuração no painel de configurações.
     * @param {Event} event
     */
    handleSettingChange(event) {
        const { id, checked } = event.target;
        if (this.state.settings.hasOwnProperty(id)) {
            this.state.settings[id] = checked;
            this._writeStorage('validatorSettings', JSON.stringify(this.state.settings));
        }
    }
}

/**
 * Garante que o DOM esteja carregado antes de instanciar a aplicação.
 */
document.addEventListener('DOMContentLoaded', () => {
    const registeredPlugins = window.prettierPlugins;
    window.prettierPlugins = Array.isArray(registeredPlugins)
        ? registeredPlugins
        : [registeredPlugins?.html, registeredPlugins?.babel, registeredPlugins?.estree, registeredPlugins?.postcss].filter(Boolean);
    new App();
});