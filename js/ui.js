/**
 * ui.js - Módulo para centralizar referências a elementos do DOM.
 */
export const ui = {
    // App e Loader
    appContainer: document.querySelector('.app-container'),
    loader: document.getElementById('loader-overlay'),

    // Header
    themeToggle: document.getElementById('themeToggle'),

    // Sidebar
    sidebar: document.querySelector('.sidebar'),
    sidebarToggle: document.getElementById('sidebarToggle'),
    languageIcons: document.querySelectorAll('.lang-icon'),

    // Painel do Editor
    editorHeader: document.querySelector('.editor-header'),
    codeInput: document.getElementById('codeInput'),
    runButton: document.getElementById('runButton'),
    formatButton: document.getElementById('formatButton'),
    examplesButton: document.getElementById('examplesButton'),

    // Abas de Modo de Entrada (Editor, Upload, URL)
    inputModeTabs: document.querySelectorAll('.editor-header .tab-btn'),
    inputCodePanel: document.getElementById('input-mode-code'),
    inputUploadPanel: document.getElementById('input-mode-upload'),
    inputUrlPanel: document.getElementById('input-mode-url'),
    fileInput: document.getElementById('fileInput'),
    urlInput: document.getElementById('urlInput'),

    // Painel de Resultados
    resultsTabs: document.querySelectorAll('.results-tabs .tab-btn'),
    errorsContent: document.getElementById('errors-content'),
    warningsContent: document.getElementById('warnings-content'),
    suggestionsContent: document.getElementById('suggestions-content'),
    clearButton: document.getElementById('clearButton'),

    // Popup
    popupOverlay: document.getElementById('popupOverlay'),
    popup: document.getElementById('popup'),
    popupTitle: document.getElementById('popupTitle'),
    popupContent: document.getElementById('popupContent'),
    closePopupBtn: document.getElementById('closePopupBtn'),
    copyButton: document.getElementById('copyButton'),
    useExampleButton: document.getElementById('useExampleButton'),
};
