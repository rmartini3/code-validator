import ThemeManager from './themeManager.js';
import { chatManager } from './chat.js';
import { LanguageTips } from './LanguageTips.js';
import LanguageDetector from './validators/languageDetector.js';
import SyntaxValidator from './validators/syntaxValidator.js';
import IndentationValidator from './validators/indentationValidator.js';
import PooUmlValidator from './validators/pooUmlValidator.js';
import AccessibilityValidator from './validators/accessibilityValidator.js';
import { knowledgeBase, playbooks } from './chatbotKnowledge.js';

document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENT SELECTORS ---
    const codeInput = document.getElementById('codeInput');
    const runButton = document.getElementById('runButton');
    const clearButton = document.getElementById('clearButton');
    const formatButton = document.getElementById('formatButton');
    const examplesButton = document.getElementById('examplesButton');
    const languageIcons = document.querySelectorAll('.lang-icon');
    const inputModeTabs = document.querySelectorAll('.input-mode-tabs .tab-btn');
    const inputModePanels = document.querySelectorAll('.input-mode-panel');
    const fileInput = document.getElementById('fileInput');
    const dropZone = document.getElementById('dropZone');
    const sidebar = document.querySelector('.sidebar');
    const urlInput = document.getElementById('urlInput');
    const fetchUrlButton = document.getElementById('fetchUrlButton');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const checkIndentation = document.getElementById('checkIndentation');
    const checkAccessibility = document.getElementById('checkAccessibility');
    const playbookSelect = document.getElementById('playbookSelect');
    const chatInput = document.getElementById('chatInput');
    const chatSendButton = document.getElementById('chatSendButton');
    const loader = document.getElementById('loader-overlay');

    // --- STATE ---
    let validationSettings = {};
    let currentLanguage = 'html';

    // --- MODULE INSTANCES ---
    const syntaxValidator = new SyntaxValidator(chatManager);
    const indentationValidator = new IndentationValidator(chatManager);
    const pooUmlValidator = new PooUmlValidator(chatManager);
    const accessibilityValidator = new AccessibilityValidator(chatManager);
    const languageTips = new LanguageTips(chatManager);

    // --- INITIALIZATION ---
    ThemeManager.init();
    loadSettings();
    populatePlaybooks();
    clearChat();

    // --- EVENT LISTENERS ---
    runButton.addEventListener('click', handleValidation);
    clearButton.addEventListener('click', clearChat);
    formatButton.addEventListener('click', handleFormatCode);
    examplesButton.addEventListener('click', showExample);
    codeInput.addEventListener('input', handleAutoDetection);
    fileInput.addEventListener('change', handleFileSelect);
    sidebarToggle.addEventListener('click', toggleSidebar);
    fetchUrlButton.addEventListener('click', handleUrlFetch);
    checkIndentation.addEventListener('change', (e) => { validationSettings.indentation = e.target.checked; saveSettings(); });
    checkAccessibility.addEventListener('change', (e) => { validationSettings.accessibility = e.target.checked; saveSettings(); });
    playbookSelect.addEventListener('change', handlePlaybookSelection);
    chatSendButton.addEventListener('click', handleUserQuery);
    chatInput.addEventListener('keyup', (e) => { if (e.key === 'Enter') handleUserQuery(); });


    languageIcons.forEach(icon => {
        icon.addEventListener('click', (e) => {
            e.preventDefault();
            currentLanguage = icon.getAttribute('data-lang');
            languageIcons.forEach(i => i.classList.remove('active'));
            icon.classList.add('active');
            chatManager.adicionarMensagem(`Linguagem alterada para ${currentLanguage.toUpperCase()}. Pronto para analisar!`, 'assistant-message');
        });
    });

    inputModeTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const mode = tab.getAttribute('data-mode');

            inputModeTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            inputModePanels.forEach(panel => {
                if (panel.id === `input-mode-${mode}`) {
                    panel.classList.add('active');
                } else {
                    panel.classList.remove('active');
                }
            });
        });
    });

    // --- DRAG AND DROP EVENT LISTENERS ---
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter', 'dragover'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.add('drag-over'), false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        dropZone.addEventListener(eventName, () => dropZone.classList.remove('drag-over'), false);
    });

    dropZone.addEventListener('drop', handleFileDrop, false);
    // --- HANDLER FUNCTIONS ---

    /**
     * Handles the entire validation flow.
     */
    async function handleValidation() {
        const code = codeInput.value.trim();
        if (!code) {
            chatManager.adicionarMensagem('Por favor, insira um código para validar.', 'assistant-message warning');
            return;
        }

        clearChat(false); // Clear previous results but keep welcome message structure
        showLoader(true);

        chatManager.adicionarMensagem(`Iniciando análise para ${currentLanguage.toUpperCase()}...`, 'assistant-message');

        // Simulate async operations
        await sleep(500);

        // 1. Syntax Validation
        const syntaxOk = syntaxValidator.validate(code, currentLanguage);

        // Stop if there's a critical syntax error
        if (!syntaxOk) {
            chatManager.adicionarMensagem('Análise interrompida devido a erros de sintaxe.', 'assistant-message error');
            showLoader(false);
            return;
        }

        await sleep(300);

        // 2. Indentation Validation (simulated)
        if (validationSettings.indentation) {
            indentationValidator.validate(code, currentLanguage);
            await sleep(300);
        }

        // 3. POO/UML Validation (only for JS)
        if (currentLanguage === 'javascript') {
            pooUmlValidator.validate(code);
            await sleep(300);
        }
        // 4. Accessibility Validation (only for HTML)
        if (currentLanguage === 'html' && validationSettings.accessibility) {
            accessibilityValidator.validate(code);
            await sleep(300);
        }

        chatManager.adicionarMensagem('Análise completa! O assistente concluiu todas as etapas.', 'assistant-message success');
        showLoader(false);
    }

    /**
     * Formats the code in the editor using Prettier.
     */
    async function handleFormatCode() {
        const code = codeInput.value;
        if (!code.trim()) {
            chatManager.adicionarMensagem('Não há código para formatar.', 'assistant-message warning');
            return;
        }

        showLoader(true);
        await sleep(200); // Give feedback that something is happening

        const parserMap = {
            html: 'html',
            css: 'css',
            javascript: 'babel'
        };
        const parser = parserMap[currentLanguage];

        try {
            const formattedCode = prettier.format(code, {
                parser: parser, // @ts-ignore
                plugins: prettierPlugins,
            });
            codeInput.value = formattedCode;
            chatManager.adicionarMensagem('Código formatado com sucesso!', 'assistant-message success');
        } catch (error) {
            chatManager.adicionarMensagem(`Ocorreu um erro ao formatar o código: ${error.message}`, 'assistant-message error');
        } finally {
            showLoader(false);
        }
    }

    /**
     * Clears the chat and shows the welcome message.
     * @param {boolean} showWelcome - Whether to show the welcome message.
     */
    function clearChat(showWelcome = true) {
        chatManager.clear();
        const tipIcon = '<i class="fas fa-lightbulb"></i>';
        if (showWelcome) {
            chatManager.adicionarMensagem(
                'Olá! Sou seu Assistente RPA de Validação. Cole seu código no editor, selecione a linguagem e clique em "Validar Código" para iniciar a análise completa.',
                'assistant-message'
            );
        } else {
            // Show a random tip when clearing results
            const randomTip = languageTips.getRandomTip(currentLanguage);
            chatManager.adicionarMensagem(`${tipIcon} <strong>Dica Rápida:</strong> ${randomTip}`, 'assistant-message');
        }
    }

    /**
     * Handles file selection from the input.
     * @param {Event} e The change event.
     */
    function handleFileSelect(e) {
        const files = e.target.files;
        if (files.length > 0) {
            readFile(files[0]);
        }
    }

    /**
     * Handles file drop event.
     * @param {DragEvent} e The drop event.
     */
    function handleFileDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files.length > 0) {
            readFile(files[0]);
        }
    }

    /**
     * Reads a file and puts its content into the code editor.
     * @param {File} file The file to read.
     */
    function readFile(file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            codeInput.value = e.target.result;
            chatManager.adicionarMensagem(`Arquivo <strong>${file.name}</strong> carregado no editor.`, 'assistant-message');
            // Switch back to editor tab
            document.querySelector('.input-mode-tabs .tab-btn[data-mode="code"]').click();
        };
        reader.onerror = () => {
            chatManager.adicionarMensagem(`Ocorreu um erro ao ler o arquivo <strong>${file.name}</strong>.`, 'assistant-message error');
        };
        reader.readAsText(file);
    }

    /**
     * Simulates fetching code from a URL.
     */
    async function handleUrlFetch() {
        const url = urlInput.value.trim();
        if (!url) {
            chatManager.adicionarMensagem('Por favor, insira uma URL para buscar.', 'assistant-message warning');
            return;
        }

        showLoader(true);
        chatManager.adicionarMensagem(`Simulando busca de conteúdo da URL: <strong>${url}</strong>...`, 'assistant-message');

        await sleep(1000); // Simulate network delay

        // This is a simulation. A real fetch would be blocked by CORS.
        if (url.includes('example.com')) {
            const mockHtml = `<!DOCTYPE html>
<html>
<head>
    <title>Página de Exemplo</title>
</head>
<body>
    <h1>Olá, Mundo!</h1>
    <p>Este é um conteúdo HTML simulado carregado da URL ${url}.</p>
</body>
</html>`;
            codeInput.value = mockHtml;
            chatManager.adicionarMensagem('Conteúdo da URL de exemplo carregado com sucesso no editor!', 'assistant-message success');
            // Switch back to editor tab
            document.querySelector('.input-mode-tabs .tab-btn[data-mode="code"]').click();
        } else {
            chatManager.adicionarMensagem(
                `<strong>Falha na Simulação de Busca</strong><br>A busca de conteúdo de <strong>${url}</strong> falhou. Em um ambiente real, isso geralmente ocorre devido a restrições de segurança do navegador (CORS). Esta funcionalidade requer um back-end para ser totalmente operacional.`,
                'assistant-message error'
            );
        }

        showLoader(false);
    }


    /**
     * Detects language as the user types and updates the UI.
     */
    function handleAutoDetection() {
        const code = codeInput.value;
        if (code.length < 20) return; // Avoid detection on very short snippets

        const detectedLang = LanguageDetector.detect(code);
        if (detectedLang && detectedLang !== currentLanguage) {
            // This is where you could show a banner or a subtle hint
            console.log(`Linguagem detectada: ${detectedLang}. Linguagem selecionada: ${currentLanguage}.`);
            // Example: syntaxValidator.showLanguageWarning(detectedLang, currentLanguage);
        }
    }

    /**
     * Toggles the sidebar visibility.
     */
    function toggleSidebar() {
        sidebar.classList.toggle('collapsed');
        const icon = sidebarToggle.querySelector('i');
        icon.className = sidebar.classList.contains('collapsed') ? 'fas fa-chevron-right' : 'fas fa-chevron-left';
    }

    /**
     * Shows a code example for the current language.
     */
    function showExample() {
        const example = languageTips.getExample(currentLanguage);
        const message = `
            <strong>${example.title}</strong>
            <p>${example.explanation}</p>
            <pre><code>${example.code.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
        `;
        chatManager.adicionarMensagem(message, 'assistant-message');
    }

    /**
     * Loads user settings from localStorage.
     */
    function loadSettings() {
        const savedSettings = localStorage.getItem('validationSettings');
        if (savedSettings) {
            validationSettings = JSON.parse(savedSettings);
        } else {
            // Default settings
            validationSettings = { indentation: true, accessibility: true };
        }

        // Update UI
        checkIndentation.checked = validationSettings.indentation;
        checkAccessibility.checked = validationSettings.accessibility;
    }

    /**
     * Saves user settings to localStorage.
     */
    function saveSettings() {
        localStorage.setItem('validationSettings', JSON.stringify(validationSettings));
    }
    // --- UTILITY FUNCTIONS ---

    /**
     * Handles user queries from the chat input.
     */
    function handleUserQuery() {
        const query = chatInput.value.trim().toLowerCase();
        if (!query) return;

        chatManager.adicionarMensagem(query, 'user-message');
        chatInput.value = '';

        // Simple rule-based responses
        setTimeout(() => {
            let response = null;
            for (const key in knowledgeBase) {
                if (knowledgeBase[key].keywords.some(keyword => query.includes(keyword))) {
                    response = knowledgeBase[key].response;
                    break;
                }
            }

            chatManager.adicionarMensagem(response || knowledgeBase.default.response, 'assistant-message');
        }, 500);
    }

    /**
     * Populates the playbook dropdown in settings.
     */
    function populatePlaybooks() {
        playbooks.forEach(playbook => {
            const option = document.createElement('option');
            option.value = playbook.id;
            option.textContent = playbook.title;
            playbookSelect.appendChild(option);
        });
    }

    function handlePlaybookSelection(e) {
        const selectedId = e.target.value;
        if (!selectedId) return;

        const playbook = playbooks.find(p => p.id === selectedId);
        if (playbook) {
            codeInput.value = playbook.code;
            chatManager.adicionarMensagem(`Cenário de playbook "${playbook.title}" carregado no editor.`, 'assistant-message');
            document.querySelector('.input-mode-tabs .tab-btn[data-mode="code"]').click();
        }
        e.target.value = ""; // Reset select
    }

    function showLoader(show) {
        loader.classList.toggle('hidden', !show);
    }

    function sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
});