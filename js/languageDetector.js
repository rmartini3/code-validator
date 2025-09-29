/**
 * Detects language based on code content using a scoring system.
 */
const LanguageDetector = {
    /**
     * Detects the programming language from a snippet of code.
     * @param {string} code The code snippet.
     * @returns {string|null} The detected language ('html', 'css', 'javascript') or null.
     */
    detect(code) {
        const snippet = code.substring(0, 2000); // Analyze the first 2000 chars for performance

        const scores = {
            html: 0,
            css: 0,
            javascript: 0,
        };

        // HTML patterns
        if (/(<!DOCTYPE html>|<html\s)/i.test(snippet)) scores.html += 50;
        scores.html += (snippet.match(/<\w+\s*.*?>/g) || []).length * 2; // Any tag
        scores.html += (snippet.match(/<\/(p|div|span|a|h[1-6])>/g) || []).length * 3; // Common closing tags

        // CSS patterns
        // Selector { property: value; }
        scores.css += (snippet.match(/[\w\s.#-]*\s*\{[\s\S]*?\}/g) || []).length * 5;
        scores.css += (snippet.match(/color:|background-color:|font-size:|display:|margin:|padding:/g) || []).length * 2;
        if (scores.css > 0 && scores.html === 0) scores.css += 10; // Boost if no HTML tags are found

        // JavaScript patterns
        if (/\b(function|const|let|var)\s+\w+\s*=?/g.test(snippet)) scores.javascript += 10;
        if (/\b(import|export)\b/g.test(snippet)) scores.javascript += 10;
        scores.javascript += (snippet.match(/\.\w+\s*\(/g) || []).length; // Method calls like .then(
        scores.javascript += (snippet.match(/console\.log/g) || []).length * 3;
        scores.javascript += (snippet.match(/===|!==/g) || []).length * 2;
        scores.javascript += (snippet.match(/=>/g) || []).length * 2; // Arrow functions

        // If inside <script> tags, it's likely JS
        if (/<script\s*.*?>[\s\S]*?<\/script>/i.test(snippet)) {
            scores.javascript += 20;
        }

        const bestMatch = Object.keys(scores).reduce((a, b) => scores[a] > scores[b] ? a : b);

        return scores[bestMatch] > 5 ? bestMatch : null;
    }
};

export default LanguageDetector;