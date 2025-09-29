/**
 * ThemeManager.js - Módulo para alternar entre temas claro e escuro.
 */
export class ThemeManager {
    constructor(toggleButton) {
        this.toggleButton = toggleButton;
        this.themeKey = 'dev-validator-theme';
    }

    /**
     * Carrega o tema salvo ou define o padrão (escuro).
     */
    loadTheme() {
        const savedTheme = localStorage.getItem(this.themeKey);
        // Define o tema escuro como padrão se nada for salvo
        this.setTheme(savedTheme || 'dark');
    }

    /**
     * Alterna entre o tema claro e escuro.
     */
    toggleTheme() {
        const isLight = document.body.classList.contains('light-theme');
        this.setTheme(isLight ? 'dark' : 'light');
    }

    /**
     * Aplica o tema especificado na aplicação.
     * @param {string} themeName - O nome do tema ('light' or 'dark').
     */
    setTheme(themeName) {
        document.body.classList.toggle('light-theme', themeName === 'light');
        localStorage.setItem(this.themeKey, themeName);

        if (this.toggleButton) {
            const icon = this.toggleButton.querySelector('i');
            if (icon) {
                // Sol para tema escuro, Lua para tema claro
                icon.className = themeName === 'light' ? 'fas fa-moon' : 'fas fa-sun';
            }
        }
    }
}
