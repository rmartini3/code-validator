/**
 * @file utils.js
 * @description Funções utilitárias reutilizáveis para a aplicação.
 */

/**
 * Cria uma versão "debounced" de uma função, que atrasa sua execução
 * até que um certo tempo tenha passado sem que ela seja chamada novamente.
 * @param {Function} func - A função a ser "debounced".
 * @param {number} delay - O tempo de espera em milissegundos.
 * @returns {Function} A nova função "debounced".
 */
export function debounce(func, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
}