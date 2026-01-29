/* ========================================
   FUNÇÕES UTILITÁRIAS
======================================== */

/**
 * Gera um ID único com prefixo
 * @param {string} prefix - Prefixo do ID (cat, top, note)
 * @returns {string} ID único
 */
function generateId(prefix) {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substr(2, 9);
    return `${prefix}_${timestamp}_${random}`;
}

/**
 * Formata data para exibição
 * @param {string} dateString - Data em ISO
 * @returns {string} Data formatada
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    // Menos de 1 minuto
    if (diffMins < 1) return 'Agora';
    
    // Menos de 1 hora
    if (diffMins < 60) return `${diffMins} min atrás`;
    
    // Menos de 24 horas
    if (diffHours < 24) return `${diffHours}h atrás`;
    
    // Menos de 7 dias
    if (diffDays < 7) return `${diffDays}d atrás`;
    
    // Formato padrão
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

/**
 * Formata data completa
 * @param {string} dateString - Data em ISO
 * @returns {string} Data e hora formatadas
 */
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Trunca texto com reticências
 * @param {string} text - Texto a truncar
 * @param {number} maxLength - Comprimento máximo
 * @returns {string} Texto truncado
 */
function truncateText(text, maxLength = 100) {
    if (!text || text.length <= maxLength) return text;
    return text.substr(0, maxLength).trim() + '...';
}

/**
 * Escapa HTML para prevenir XSS
 * @param {string} text - Texto a escapar
 * @returns {string} Texto escapado
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * Remove tags HTML de um texto
 * @param {string} html - HTML a limpar
 * @returns {string} Texto puro
 */
function stripHtml(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent || div.innerText || '';
}

/**
 * Debounce - atrasa execução de função
 * @param {Function} func - Função a executar
 * @param {number} wait - Tempo de espera em ms
 * @returns {Function} Função com debounce
 */
function debounce(func, wait = 300) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Valida se um texto está vazio
 * @param {string} text - Texto a validar
 * @returns {boolean} True se válido
 */
function isValidText(text) {
    return text && text.trim().length > 0;
}

/**
 * Normaliza texto para busca (remove acentos, lowercase)
 * @param {string} text - Texto a normalizar
 * @returns {string} Texto normalizado
 */
function normalizeForSearch(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

/**
 * Converte hex para RGB
 * @param {string} hex - Cor em hexadecimal
 * @returns {object} Objeto com r, g, b
 */
function hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
}

/**
 * Verifica se cor é clara ou escura
 * @param {string} hex - Cor em hexadecimal
 * @returns {boolean} True se for clara
 */
function isLightColor(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return false;
    
    // Fórmula de luminância
    const luminance = (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
    return luminance > 0.5;
}

/**
 * Copia texto para clipboard
 * @param {string} text - Texto a copiar
 * @returns {Promise<boolean>} Promessa com sucesso/falha
 */
async function copyToClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('Erro ao copiar:', err);
        return false;
    }
}

/**
 * Download de arquivo
 * @param {string} content - Conteúdo do arquivo
 * @param {string} filename - Nome do arquivo
 * @param {string} mimeType - Tipo MIME
 */
function downloadFile(content, filename, mimeType = 'text/plain') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

/**
 * Lê arquivo como texto
 * @param {File} file - Arquivo a ler
 * @returns {Promise<string>} Conteúdo do arquivo
 */
function readFileAsText(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.onerror = (e) => reject(e);
        reader.readAsText(file);
    });
}

/**
 * Confirma ação com o usuário
 * @param {string} message - Mensagem de confirmação
 * @returns {boolean} True se confirmado
 */
function confirmAction(message) {
    return confirm(message);
}

/**
 * Sorteia array
 * @param {Array} array - Array a sortear
 * @returns {Array} Array embaralhado
 */
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/**
 * Agrupa array por propriedade
 * @param {Array} array - Array a agrupar
 * @param {string} key - Propriedade para agrupar
 * @returns {Object} Objeto agrupado
 */
function groupBy(array, key) {
    return array.reduce((result, item) => {
        const group = item[key];
        if (!result[group]) {
            result[group] = [];
        }
        result[group].push(item);
        return result;
    }, {});
}

/**
 * Remove duplicatas de array
 * @param {Array} array - Array com possíveis duplicatas
 * @param {string} key - Chave para comparação (opcional)
 * @returns {Array} Array sem duplicatas
 */
function removeDuplicates(array, key = null) {
    if (!key) {
        return [...new Set(array)];
    }
    
    const seen = new Set();
    return array.filter(item => {
        const value = item[key];
        if (seen.has(value)) {
            return false;
        }
        seen.add(value);
        return true;
    });
}

/**
 * Ordena array por propriedade
 * @param {Array} array - Array a ordenar
 * @param {string} key - Propriedade para ordenar
 * @param {string} order - 'asc' ou 'desc'
 * @returns {Array} Array ordenado
 */
function sortBy(array, key, order = 'asc') {
    return [...array].sort((a, b) => {
        const valueA = a[key];
        const valueB = b[key];
        
        if (valueA < valueB) return order === 'asc' ? -1 : 1;
        if (valueA > valueB) return order === 'asc' ? 1 : -1;
        return 0;
    });
}

/**
 * Calcula estatísticas de array numérico
 * @param {Array<number>} numbers - Array de números
 * @returns {Object} Estatísticas (min, max, avg, sum)
 */
function calculateStats(numbers) {
    if (!numbers || numbers.length === 0) {
        return { min: 0, max: 0, avg: 0, sum: 0, count: 0 };
    }
    
    const sum = numbers.reduce((acc, num) => acc + num, 0);
    return {
        min: Math.min(...numbers),
        max: Math.max(...numbers),
        avg: sum / numbers.length,
        sum: sum,
        count: numbers.length
    };
}

// Exporta funções (caso use módulos ES6 no futuro)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateId,
        formatDate,
        formatDateTime,
        truncateText,
        escapeHtml,
        stripHtml,
        debounce,
        isValidText,
        normalizeForSearch,
        hexToRgb,
        isLightColor,
        copyToClipboard,
        downloadFile,
        readFileAsText,
        confirmAction,
        shuffleArray,
        groupBy,
        removeDuplicates,
        sortBy,
        calculateStats
    };
}