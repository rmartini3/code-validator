// app.js - Script principal que coordena a interface e as validações locais.

// --- Importação de Módulos Locais ---
import ThemeManager from './themeManager.js';
import { chatManager } from './chat.js';
import { LanguageTips } from './LanguageTips.js';
import { LanguageDetector } from './LanguageDetector.js';
import { SyntaxValidator } from './SyntaxValidator.js';
import { IndentationValidator } from './IndentationValidator.js';
import { PooUmlValidator } from './PooUmlValidator.js';

// --- Evento de Carregamento do DOM ---
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM Content Loaded! (V1 - Front-end)');

    // --- Referências aos Elementos do DOM ---
    const languageSelect = document.getElementById('languageSelect');
    const codeInput = document.getElementById('codeInput');
    const validateButton = document.getElementById('runButton');
    const formatButton = document.getElementById('formatButton'); // Novo
    const checkIndentation = document.getElementById('checkIndentation');
    const checkOOP = document.getElementById('checkOOP');
    const currentLanguageSpan = document.getElementById('currentLanguage');
    const tipOfTheDayP = document.getElementById('tipOfTheDay');
    const exampleBtn = document.querySelector('.example-btn');
    const clearButton = document.getElementById('clearButton');
    const chatBox = document.getElementById('chatBox');
    const popupOverlay = document.getElementById('popupOverlay');
    const popup = document.getElementById('popup');
    const closePopupBtn = document.querySelector('.popup .close-btn');
    const popupTitle = document.getElementById('popupTitle');
    const popupExplanation = document.getElementById('popupExplanation');
    const popupExampleCode = document.getElementById('popup-exemplo');
    const copyButton = document.getElementById('copyButton');
    const useExampleButton = document.getElementById('useExampleButton');
    const languageWarningBanner = document.getElementById('language-warning-banner');
    const themeToggle = document.getElementById('themeToggle');
    const loaderOverlay = document.getElementById('loader-overlay');

    // --- Instanciação de Classes Locais ---
    const languageTips = new LanguageTips();
    const themeManager = new ThemeManager();
    const languageDetector = new LanguageDetector();
    const syntaxValidator = new SyntaxValidator(languageDetector);
    const indentationValidator = new IndentationValidator(chatManager);
    const pooUmlValidator = new PooUmlValidator(chatManager);

    // --- Funções Auxiliares de UI (Inclusas no escopo) ---
    function showLoader() {
        if (loaderOverlay) loaderOverlay.classList.remove('hidden');
    }

    function hideLoader() {
        if (loaderOverlay) loaderOverlay.classList.add('hidden');
    }

    function openPopup(language) {
        // ... (lógica do popup omitida, mas mantida no arquivo original)
        if (popup && popupOverlay) {
            const exampleData = languageTips.getExample(language);
            popupTitle.textContent = exampleData.title;
            popupExplanation.textContent = exampleData.explanation;
            popupExampleCode.textContent = exampleData.code;
            popup.style.display = 'block';
            popupOverlay.style.display = 'block';
        }
    }

    function closePopup() {
        if (popup && popupOverlay) {
            popup.style.display = 'none';
            popupOverlay.style.display = 'none';
        }
    }

    function clearChat() {
        if (chatBox) {
            chatBox.innerHTML = '';
            // Nova mensagem de boas-vindas com a persona Assistente RPA
            const welcomeMessage = `
                <p>Olá! Sou seu <strong>Assistente RPA de Validação</strong>. Cole seu código no editor e clique em "Validar Código" para iniciar uma análise de Sintaxe, Indentação e Princípios POO/UML. Vamos começar!</p>
                <div class="language-info mt-10"><p class="tip-of-the-day"><i class="fas fa-lightbulb"></i> Dica do Dia: ${languageTips.getRandomTip(languageSelect.value)}</p></div>`;

            chatManager.adicionarMensagem(welcomeMessage, 'assistant-message');
        }
    }

    function updateLanguageInfo(language) {
        if (languageSelect) {
            const tip = languageTips.getRandomTip(language);
            const languageName = languageSelect.options[languageSelect.selectedIndex].text;
            if (currentLanguageSpan) currentLanguageSpan.textContent = languageName;
            if (tipOfTheDayP) tipOfTheDayP.innerHTML = `<i class="fas fa-lightbulb"></i> Dica: ${tip}`;
        }
    }

    function handleCopyButtonState(buttonElement) {
        // ... (lógica de cópia omitida, mas mantida no arquivo original)
        if (buttonElement) {
            const originalText = buttonElement.innerHTML;
            buttonElement.innerHTML = '<i class="fas fa-check"></i> Copiado!';
            setTimeout(() => {
                if (buttonElement) buttonElement.innerHTML = originalText;
            }, 2000);
        }
    }

    // --- Lógica de Feature Requerendo Back-end ---
    function handleBackendFeature() {
        const message = `
            <p class="error">❌ Recurso de Back-end Requerido:</p>
            <p>A formatação automática e a geração de Pseudocódigo (IA) exigem a API do servidor.</p>
            <p>Esta funcionalidade estará disponível na <strong>Versão 2</strong>.</p>
        `;
        chatManager.adicionarMensagem(message, 'assistant-message error');
    }


    // --- NOVA FUNÇÃO DE VALIDAÇÃO (Local) ---
    async function handleValidation() {
        const selectedLanguage = languageSelect.value;
        const codeToValidate = codeInput.value;
        const checkIndentationIsOn = checkIndentation.checked;
        const checkOOPIsOn = checkOOP.checked;

        if (!codeToValidate.trim()) {
            chatManager.adicionarMensagem("<p>Por favor, insira um trecho de código para validar.</p>", 'assistant-message warning');
            return;
        }

        clearChat(); // Limpa e mostra a saudação inicial
        showLoader();

        // 1. Enviar código para o chat (User Message)
        const userMessageHtml = `<pre class="code-example">${codeToValidate}</pre>`;
        chatManager.adicionarMensagem(userMessageHtml, 'user-message');
        chatManager.adicionarMensagem('<p class="info">Iniciando análise. Executando Pipeline RPA...</p>', 'assistant-message info');


        // Simulação de delay para experiência RPA
        await new Promise(resolve => setTimeout(resolve, 800));

        // 2. Validação de Sintaxe (Sempre obrigatória)
        // O SyntaxValidator chama o chatManager internamente.
        const isSyntaxValid = await syntaxValidator.validate(codeToValidate, selectedLanguage, languageWarningBanner);

        // Se a sintaxe for inválida, interrompe as verificações posteriores
        if (!isSyntaxValid) {
            hideLoader();
            chatManager.adicionarMensagem('<p class="error">⚠️ Análise interrompida: Erros de sintaxe impedem verificações de Indentação e POO.</p>', 'assistant-message warning');
            return;
        }

        // 3. Validação de Indentação (Opcional)
        if (checkIndentationIsOn) {
            await new Promise(resolve => setTimeout(resolve, 300));
            // O IndentationValidator chama o chatManager internamente.
            indentationValidator.validate(codeToValidate);
        }

        // 4. Validação de POO/UML (Opcional)
        if (checkOOPIsOn) {
            await new Promise(resolve => setTimeout(resolve, 300));
            // O PooUmlValidator chama o chatManager internamente.
            pooUmlValidator.validate(codeToValidate, selectedLanguage);
        }
        
        // 5. Finalização
        await new Promise(resolve => setTimeout(resolve, 500));
        chatManager.adicionarMensagem('<p class="success">✅ Pipeline de Validação Concluído. Resultados acima.</p>', 'assistant-message success');
        hideLoader();
    }

    // --- "Ouvintes" de Eventos (Event Listeners) ---
    if (validateButton) validateButton.addEventListener('click', handleValidation);
    if (formatButton) formatButton.addEventListener('click', handleBackendFeature); // Recurso V2
    if (clearButton) clearButton.addEventListener('click', clearChat);

    if (languageSelect) languageSelect.addEventListener('change', (event) => {
        updateLanguageInfo(event.target.value);
    });

    if (exampleBtn) exampleBtn.addEventListener('click', () => {
        if (languageSelect) openPopup(languageSelect.value);
    });

    if (closePopupBtn) closePopupBtn.addEventListener('click', closePopup);
    if (popupOverlay) popupOverlay.addEventListener('click', closePopup);

    if (copyButton) copyButton.addEventListener('click', () => {
        if (popupExampleCode) {
            navigator.clipboard.writeText(popupExampleCode.textContent).then(() => {
                handleCopyButtonState(copyButton);
            }).catch(err => {
                chatManager.adicionarMensagem('Erro ao copiar o código. Tente novamente.', 'assistant-message error');
            });
        }
    });

    if (useExampleButton) useExampleButton.addEventListener('click', () => {
        if (codeInput && popupExampleCode) {
            codeInput.value = popupExampleCode.textContent;
            closePopup();
            // Simula um "input" para o LanguageDetector funcionar automaticamente (se implementado)
            codeInput.dispatchEvent(new Event('input')); 
            codeInput.scrollIntoView({ behavior: 'smooth' });
        }
    });

    if (languageWarningBanner) {
        // Agora o banner é controlado pelo SyntaxValidator, mas o clique manual precisa do handler
        languageWarningBanner.addEventListener('click', () => {
            syntaxValidator.hideLanguageWarningBanner(languageWarningBanner);
        });
    }

    if (themeToggle) themeToggle.addEventListener('click', () => {
        themeManager.toggleTheme();
    });

    // --- Chamadas Iniciais ao Carregar a Página ---
    if (languageSelect) updateLanguageInfo(languageSelect.value);
    themeManager.loadTheme();
    clearChat();
});