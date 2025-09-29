/**
 * app.js - Ponto de entrada principal da aplicação.
 */

import { ui } from './ui.js';
import { ThemeManager } from './ThemeManager.js';
import { debounce } from './utils.js';
import { LanguageTips } from './LanguageTips.js';
import {
    handleSidebarToggle,
    handleLanguageSelect,
    handleInputModeChange,
    handleResultsTabChange,
    handleClearResults,
    handleFileUpload,
    handleFormatCode,
    handleValidation,
    handleShowExamples,
    handleClosePopup,
    handleCopyExample,
    handleUseExample,
    handleAutoDetection
} from './handlers.js';

document.addEventListener('DOMContentLoaded', async () => {
    // --- Inicialização de Módulos ---
    const themeManager = new ThemeManager(ui.themeToggle);
    themeManager.loadTheme();

    const languageTips = new LanguageTips('js/tips.json', 'js/examples.json');
    await languageTips.loadData();

    // Passa a instância para os handlers que precisam dela
    const boundHandleValidation = () => handleValidation(languageTips);
    const boundHandleShowExamples = () => handleShowExamples(languageTips);

    // --- Configuração dos Event Listeners ---

    // Tema
    ui.themeToggle.addEventListener('click', () => themeManager.toggleTheme());

    // Barra Lateral
    ui.sidebarToggle.addEventListener('click', handleSidebarToggle);
    ui.languageIcons.forEach(icon => {
        icon.addEventListener('click', handleLanguageSelect);
    });

    // Painel do Editor
    ui.codeInput.addEventListener('input', debounce(handleAutoDetection, 300));
    ui.runButton.addEventListener('click', boundHandleValidation);
    ui.formatButton.addEventListener('click', handleFormatCode);
    ui.examplesButton.addEventListener('click', boundHandleShowExamples);
    ui.fileInput.addEventListener('change', handleFileUpload);

    // Abas de Modo de Entrada
    ui.inputModeTabs.forEach(tab => {
        tab.addEventListener('click', handleInputModeChange);
    });

    // Painel de Resultados
    ui.resultsTabs.forEach(tab => {
        tab.addEventListener('click', handleResultsTabChange);
    });
    ui.clearButton.addEventListener('click', handleClearResults);

    // Popup
    ui.closePopupBtn.addEventListener('click', handleClosePopup);
    ui.popupOverlay.addEventListener('click', handleClosePopup);
    ui.copyButton.addEventListener('click', handleCopyExample);
    ui.useExampleButton.addEventListener('click', handleUseExample);

    // --- Estado Inicial da Aplicação ---
    console.log('Validador de Códigos inicializado com sucesso.');
});
