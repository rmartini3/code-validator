// js/handlers.js - Módulo para a lógica dos "event handlers".

import { ui, showLoader, hideLoader, showPopup, showLanguageWarning, hideLanguageWarning, updateLanguageSelectionUI } from './ui.js';
import { chatManager } from './chat.js';
import { detectLanguages } from './language-detector.js';

// --- Estado da Aplicação ---
let currentInputMode = 'code';

/**
 * Lida com a mudança de abas de entrada (código, upload, url).
 * @param {string} mode - O modo selecionado ('code', 'upload', 'url').
 */
export function handleTabChange(mode) {
    currentInputMode = mode;
    ui.inputTabs.forEach(t => t.classList.remove('active'));
    document.querySelector(`.tab-btn[data-mode="${mode}"]`).classList.add('active');

    ui.inputCodePanel.classList.toggle('active', currentInputMode === 'code');
    ui.inputUploadPanel.classList.toggle('active', currentInputMode === 'upload');
    ui.inputUrlPanel.classList.toggle('active', currentInputMode === 'url');
}

/**
 * Lida com o upload de um arquivo, lendo seu conteúdo e inserindo no textarea.
 * @param {Event} event - O evento de 'change' do input de arquivo.
 */
export function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            ui.codeInput.value = e.target.result;
            handleTabChange('code'); // Muda para a aba de código para o usuário ver o conteúdo
            ui.codeInput.dispatchEvent(new Event('input')); // Dispara a detecção automática
        };
        reader.readAsText(file);
    }
}

/**
 * Atualiza as informações da linguagem (dica, nome) na UI.
 * @param {LanguageTips} languageTips - A instância da classe LanguageTips.
 */
export function updateLanguageInfo(languageTips) {
    const language = ui.languageSelect.value;
    if (ui.languageSelect) {
        const tip = languageTips.getRandomTip(language);
        const languageName = ui.languageSelect.options[ui.languageSelect.selectedIndex].text;
        if (ui.currentLanguageSpan) ui.currentLanguageSpan.textContent = languageName;
        if (ui.tipOfTheDayP) ui.tipOfTheDayP.innerHTML = `💡 Dica: ${tip}`;
        ui.pseudocodeBtn.classList.toggle('hidden', language !== 'javascript');
    }
}

/**
 * Lida com a detecção automática de linguagem ao digitar no textarea.
 */
export function handleAutoDetection() {
    const code = ui.codeInput.value;
    const detectionResult = detectLanguages(code);
    const primaryLang = detectionResult.primary;

    if (primaryLang && primaryLang !== 'desconhecida') {
        if (ui.languageSelect.value !== primaryLang) {
            updateLanguageSelectionUI(primaryLang); // Atualiza o ícone na sidebar
            ui.languageSelect.dispatchEvent(new Event('change'));
        }
        hideLanguageWarning();
        displayDetectionInfo(detectionResult);
    } else if (code.trim().length > 50) {
        const unsupportedInfo = detectionResult.unsupported.length > 0 ? ` Parece ser ${detectionResult.unsupported.join(', ')}.` : '';
        showLanguageWarning(`Linguagem não reconhecida.${unsupportedInfo} A validação pode não ser precisa.`);
        displayDetectionInfo(detectionResult);
    } else {
        hideLanguageWarning();
    }
}

/**
 * Exibe uma mensagem informativa no chat com base nos resultados da detecção.
 * @param {object} detectionResult - O objeto retornado pela função detectLanguages.
 */
function displayDetectionInfo(detectionResult) {
    let messageParts = [];
    const primaryLangName = detectionResult.primary.charAt(0).toUpperCase() + detectionResult.primary.slice(1);

    if (detectionResult.secondary.length > 0) {
        const secondaryLangs = detectionResult.secondary.join(' e ');
        messageParts.push(`Detectei <strong>${primaryLangName}</strong> como linguagem principal, com blocos de <strong>${secondaryLangs.toUpperCase()}</strong> embutidos.`);
    }

    if (detectionResult.unsupported.length > 0) {
        const unsupportedLangs = detectionResult.unsupported.join(', ');
        messageParts.push(`Atenção: O código também contém trechos que parecem ser <strong>${unsupportedLangs}</strong>. Esta ferramenta não é otimizada para validar essas linguagens, então os resultados podem ser imprecisos.`);
    }

    if (messageParts.length > 0) {
        // Verifica a última mensagem para evitar repetição
        const lastMessage = ui.chatBox.querySelector('.assistant-message:last-child p');
        const fullMessage = `<p>${messageParts.join(' ')}</p>`;
        
        // Compara o conteúdo para evitar adicionar a mesma mensagem informativa várias vezes
        if (!lastMessage || !lastMessage.innerHTML.includes(messageParts[0].substring(0, 30))) {
            chatManager.adicionarMensagem(fullMessage, 'assistant-message', 'info');
        }
    }
}

/**
 * Exibe o popup de ajuda para POO/UML.
 */
export function showOopHelp() {
    showPopup({
        title: 'Análise de POO/UML',
        explanation: `<p>Esta verificação analisa seu código JavaScript em busca de boas práticas de Programação Orientada a Objetos (POO)...</p>`, // Conteúdo omitido para brevidade
        showActions: false
    });
}

/**
 * Exibe o popup de ajuda para Acessibilidade.
 */
export function showA11yHelp() {
    showPopup({
        title: 'Análise de Acessibilidade (A11y)',
        explanation: `<p>Acessibilidade na web (A11y) significa garantir que pessoas com deficiência possam usar a web...</p>`, // Conteúdo omitido para brevidade
        showActions: false
    });
}

/**
 * Lida com o clique no botão de copiar código.
 * @param {HTMLElement} buttonElement - O elemento do botão.
 */
export function handleCopyButtonState(buttonElement) {
    if (buttonElement) {
        const originalText = buttonElement.innerHTML;
        buttonElement.innerHTML = '<i class="fas fa-check"></i> Copiado!';
        setTimeout(() => {
            if (buttonElement) buttonElement.innerHTML = originalText;
        }, 2000);
    }
}

/**
 * Lida com a solicitação de validação, formatação ou geração de pseudocódigo.
 * Exibe uma mensagem informando que a funcionalidade requer um back-end.
 * @param {string} featureName - O nome da funcionalidade (ex: 'Validação de código').
 */
export function handleBackendFeature(featureName) {
    const message = `
        <p>A funcionalidade "<strong>${featureName}</strong>" requer um servidor back-end para ser executada.</p>
        <p>Na versão atual (1.0), que é puramente front-end, esta operação não está disponível. Fique atento para futuras atualizações!</p>
    `;
    chatManager.adicionarMensagem(message, 'assistant-message', 'warning');
}

/**
 * Cria a mensagem de boas-vindas dinâmica.
 * @param {LanguageTips} languageTips - A instância da classe LanguageTips.
 * @returns {string} O HTML da mensagem de boas-vindas.
 */
export function createWelcomeMessage(languageTips) {
    const hour = new Date().getHours();
    let greeting;
    if (hour < 12) {
        greeting = 'Bom dia!';
    } else if (hour < 18) {
        greeting = 'Boa tarde!';
    } else {
        greeting = 'Boa noite!';
    }

    const currentLanguage = ui.languageSelect.value;
    const randomTip = languageTips.getRandomTip(currentLanguage);

    return `
        <div class="message assistant-message">
            <div class="message-header">
                <span><i class="fas fa-robot"></i> Assistente</span>
                <span class="timestamp">${new Date().toLocaleTimeString()}</span>
            </div>
            <p>${greeting} Bem-vindo ao Validador de Códigos Avançado.</p>
            <p>Cole seu código, selecione as opções e clique em "Validar" para começar.</p>
            <div class="tip-of-the-day-chat"><strong>Dica de ${currentLanguage.toUpperCase()}:</strong> ${randomTip}</div>
        </div>`;
}

/**
 * Limpa o chat e exibe a mensagem de boas-vindas.
 * @param {LanguageTips} languageTips - A instância da classe LanguageTips.
 */
export function clearChat(languageTips) {
    if (ui.chatBox) {
        ui.chatBox.innerHTML = createWelcomeMessage(languageTips);
    }
}