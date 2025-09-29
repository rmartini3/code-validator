/**
 * handlers.js - Lógica para manipulação de eventos da UI.
 */

import { ui } from './ui.js';

let currentLang = 'html';

/**
 * Alterna a visibilidade da barra lateral.
 */
export function handleSidebarToggle() {
    document.body.classList.toggle('sidebar-collapsed');
}

/**
 * Define a linguagem ativa na UI.
 * @param {MouseEvent} event - O evento de clique do ícone da linguagem.
 */
export function handleLanguageSelect(event) {
    const target = event.currentTarget;
    currentLang = target.dataset.lang;

    ui.languageIcons.forEach(icon => icon.classList.remove('active'));
    target.classList.add('active');

    console.log(`Linguagem alterada para: ${currentLang}`);
    // Futuramente, pode-se adicionar lógica para carregar dicas ou regras específicas.
}

/**
 * Alterna entre os modos de entrada (Editor, Upload, URL).
 * @param {MouseEvent} event - O evento de clique da aba.
 */
export function handleInputModeChange(event) {
    const target = event.currentTarget;
    const mode = target.dataset.mode;

    ui.inputModeTabs.forEach(tab => tab.classList.remove('active'));
    target.classList.add('active');

    ui.inputCodePanel.classList.toggle('active', mode === 'code');
    ui.inputUploadPanel.classList.toggle('active', mode === 'upload');
    ui.inputUrlPanel.classList.toggle('active', mode === 'url');
}

/**
 * Alterna entre as abas de resultados (Erros, Alertas, Sugestões).
 * @param {MouseEvent} event - O evento de clique da aba.
 */
export function handleResultsTabChange(event) {
    const target = event.currentTarget;
    const tab = target.dataset.tab;

    ui.resultsTabs.forEach(t => t.classList.remove('active'));
    target.classList.add('active');

    ui.errorsContent.classList.toggle('active', tab === 'errors');
    ui.warningsContent.classList.toggle('active', tab === 'warnings');
    ui.suggestionsContent.classList.toggle('active', tab === 'suggestions');
}

/**
 * Limpa o conteúdo de todas as abas de resultados.
 */
export function handleClearResults() {
    ui.errorsContent.innerHTML = '';
    ui.warningsContent.innerHTML = '';
    ui.suggestionsContent.innerHTML = '';
}

/**
 * Lida com o upload de um arquivo, lendo seu conteúdo.
 * @param {Event} event - O evento de 'change' do input de arquivo.
 */
export function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            ui.codeInput.value = e.target.result;
            // Simula um clique na aba 'Editor' para mostrar o código
            ui.inputModeTabs[0].click();
        };
        reader.readAsText(file);
    }
}

/**
 * Formata o código no editor com indentação de 2 espaços.
 */
export function handleFormatCode() {
    // Esta é uma lógica de formatação muito básica, idealmente substituída por uma biblioteca.
    try {
        const code = ui.codeInput.value;
        const formattedCode = formatCode(code, currentLang);
        ui.codeInput.value = formattedCode;
        displayResults({ suggestions: ['Código formatado com sucesso!'] });
    } catch (e) {
        displayResults({ errors: [`Falha ao formatar: ${e.message}`] });
    }
}

/**
 * Executa a validação do código e exibe os resultados.
 */
export function handleValidation(languageTips) {
    const code = ui.codeInput.value;
    if (!code.trim()) {
        displayResults({ warnings: ['A área de código está vazia.'] });
        return;
    }

    handleClearResults();
    const results = validateCode(code, currentLang);
    
    // Adiciona uma dica aleatória se não houver erros
    if (results.errors.length === 0) {
        const tip = languageTips.getRandomTip(currentLang);
        results.suggestions.push(`<strong>Dica de ${currentLang.toUpperCase()}:</strong> ${tip}`);
    }

    displayResults(results);
}

// --- Funções do Popup de Exemplos ---

/**
 * Mostra o popup com a lista de exemplos para a linguagem atual.
 * @param {LanguageTips} languageTips - Instância com dicas e exemplos.
 */
export function handleShowExamples(languageTips) {
    const examples = languageTips.getExamples(currentLang);
    ui.popupTitle.textContent = `Exemplos de ${currentLang.toUpperCase()}`;

    const exampleListHTML = examples.map((ex, index) => `
        <li data-index="${index}">
            <h4>${ex.title}</h4>
            <p>${ex.explanation}</p>
        </li>
    `).join('');

    ui.popupContent.innerHTML = `<ul class="example-list">${exampleListHTML}</ul>`;

    // Adiciona listeners para cada item da lista
    ui.popupContent.querySelectorAll('li').forEach(li => {
        li.addEventListener('click', () => {
            const example = examples[li.dataset.index];
            showExampleDetail(example);
        });
    });

    ui.popup.style.display = 'flex';
    ui.popupOverlay.style.display = 'block';
    ui.popupActions.style.display = 'none'; // Esconde ações até que um exemplo seja visto
}

/**
 * Mostra os detalhes de um exemplo específico no popup.
 * @param {object} example - O objeto do exemplo clicado.
 */
function showExampleDetail(example) {
    currentExampleCode = example.code;
    ui.popupContent.innerHTML = `
        <h4>${example.title}</h4>
        <p>${example.explanation}</p>
        <div class="popup-code-wrapper">
            <pre class="popup-code">${escapeHtml(example.code)}</pre>
        </div>
    `;
    ui.popupActions.style.display = 'flex';
}

export function handleClosePopup() {
    ui.popup.style.display = 'none';
    ui.popupOverlay.style.display = 'none';
    currentExampleCode = '';
}

export function handleCopyExample() {
    if (currentExampleCode) {
        navigator.clipboard.writeText(currentExampleCode).then(() => {
            const originalText = ui.copyButton.innerHTML;
            ui.copyButton.innerHTML = '<i class="fas fa-check"></i> Copiado!';
            setTimeout(() => ui.copyButton.innerHTML = originalText, 2000);
        }).catch(err => console.error('Falha ao copiar', err));
    }
}

export function handleUseExample() {
    if (currentExampleCode) {
        ui.codeInput.value = currentExampleCode;
        handleClosePopup();
    }
}

/**
 * Detecta a linguagem do código no editor e destaca o ícone correspondente.
 */
export function handleAutoDetection() {
    const code = ui.codeInput.value;
    const result = detectLanguages(code);

    ui.languageIcons.forEach(icon => {
        icon.classList.remove('suggested');
        if (icon.dataset.lang === result.primary) {
            icon.classList.add('suggested');
        }
    });
}

// --- Funções de Lógica Interna ---

/**
 * Exibe os resultados da validação nas abas apropriadas.
 * @param {object} results - Objeto com arrays para `errors`, `warnings`, `suggestions`.
 */
function displayResults(results) {
    if (results.errors && results.errors.length > 0) {
        ui.errorsContent.innerHTML = results.errors.map(item => `<div class="result-item error">${item}</div>`).join('');
        ui.resultsTabs[0].click(); // Ativa a aba de erros
    }
    if (results.warnings && results.warnings.length > 0) {
        ui.warningsContent.innerHTML = results.warnings.map(item => `<div class="result-item warning">${item}</div>`).join('');
    }
    if (results.suggestions && results.suggestions.length > 0) {
        ui.suggestionsContent.innerHTML = results.suggestions.map(item => `<div class="result-item suggestion">${item}</div>`).join('');
    }

    if ((!results.errors || results.errors.length === 0) && (!results.warnings || results.warnings.length === 0)) {
         ui.errorsContent.innerHTML = `<div class="result-item success">Nenhum erro ou alerta encontrado.</div>`;
    }
}

/**
 * Lógica de validação de código (simplificada).
 * @param {string} code - O código a ser validado.
 * @param {string} lang - A linguagem do código.
 * @returns {object} - Objeto com os resultados.
 */
function validateCode(code, lang) {
    const results = { errors: [], warnings: [], suggestions: [] };

    if (lang === 'html') {
        if (!code.includes('<!DOCTYPE html>')) {
            results.warnings.push('Considere adicionar `<!DOCTYPE html>` para conformidade com HTML5.');
        }
        const openTags = (code.match(/</g) || []).length;
        const closeTags = (code.match(/>/g) || []).length;
        if (openTags !== closeTags) {
            results.errors.push('Número de `>` e `<` não corresponde. Verifique suas tags.');
        }
    } else if (lang === 'css') {
        const lines = code.split('\n');
        lines.forEach((line, i) => {
            if (line.includes(':') && !line.trim().endsWith('{') && !line.trim().endsWith(';')) {
                results.errors.push(`Linha ${i + 1}: Propriedade pode estar sem ponto e vírgula final.`);
            }
        });
    } else if (lang === 'javascript') {
        if ((code.match(/\{/g) || []).length !== (code.match(/\}/g) || []).length) {
            results.errors.push('Número de chaves `{}` não corresponde.');
        }
        if ((code.match(/\(/g) || []).length !== (code.match(/\)/g) || []).length) {
            results.errors.push('Número de parênteses `()` não corresponde.');
        }
        if (/var\s/.test(code)) {
            results.suggestions.push('Uso de `var` detectado. Considere usar `let` ou `const` para escopo de bloco.');
        }
    }

    return results;
}

/**
 * Lógica de formatação de código (muito simplificada).
 * @param {string} code - O código a ser formatado.
 * @returns {string} - Código formatado.
 */
function formatCode(code) {
    const lines = code.split('\n');
    let indentLevel = 0;
    const indentChar = '  '; // 2 espaços
    let formatted = '';

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        if (trimmed.startsWith('}') || trimmed.startsWith(')') || trimmed.startsWith(']')) {
            indentLevel = Math.max(0, indentLevel - 1);
        }

        formatted += indentChar.repeat(indentLevel) + trimmed + '\n';

        if (trimmed.endsWith('{') || trimmed.endsWith('(') || trimmed.endsWith('[')) {
            indentLevel++;
        }
    }
    return formatted;
}
