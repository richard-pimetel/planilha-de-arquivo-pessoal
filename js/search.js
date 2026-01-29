/* ========================================
   SEARCH - Sistema de Busca e Filtros
======================================== */

const Search = {
    // Estado atual da busca
    currentQuery: '',
    currentFilters: {
        categoryId: '',
        topicId: ''
    },
    
    /**
     * Realiza busca completa
     * @param {string} query - Texto de busca
     * @param {Object} filters - Filtros (categoryId, topicId)
     * @returns {Object} Resultados separados por tipo
     */
    search(query = '', filters = {}) {
        this.currentQuery = query.trim();
        this.currentFilters = { ...this.currentFilters, ...filters };
        
        const normalizedQuery = normalizeForSearch(this.currentQuery);
        
        // Se não tem query nem filtros, retorna tudo
        if (!normalizedQuery && !filters.categoryId && !filters.topicId) {
            return {
                categories: DataManager.getCategories(),
                topics: DataManager.data.topics,
                notes: DataManager.data.notes,
                hasResults: true,
                query: ''
            };
        }
        
        // Busca em categorias
        let categories = this.searchCategories(normalizedQuery);
        
        // Busca em tópicos (com filtro de categoria se existir)
        let topics = this.searchTopics(normalizedQuery, filters.categoryId);
        
        // Busca em notas (com filtro de tópico se existir)
        let notes = this.searchNotes(normalizedQuery, filters.topicId);
        
        const hasResults = categories.length > 0 || topics.length > 0 || notes.length > 0;
        
        console.log('🔍 Busca realizada:', {
            query: this.currentQuery,
            filters: this.currentFilters,
            results: {
                categories: categories.length,
                topics: topics.length,
                notes: notes.length
            }
        });
        
        return {
            categories,
            topics,
            notes,
            hasResults,
            query: this.currentQuery
        };
    },
    
    /**
     * Busca em categorias
     * @param {string} normalizedQuery - Query normalizada
     * @returns {Array} Categorias encontradas
     */
    searchCategories(normalizedQuery) {
        if (!normalizedQuery) {
            return DataManager.getCategories();
        }
        
        return DataManager.getCategories().filter(category => {
            const categoryName = normalizeForSearch(category.name);
            return categoryName.includes(normalizedQuery);
        });
    },
    
    /**
     * Busca em tópicos
     * @param {string} normalizedQuery - Query normalizada
     * @param {string} categoryId - ID da categoria (filtro)
     * @returns {Array} Tópicos encontrados
     */
    searchTopics(normalizedQuery, categoryId = '') {
        let topics = DataManager.data.topics;
        
        // Aplica filtro de categoria
        if (categoryId) {
            topics = topics.filter(topic => topic.categoryId === categoryId);
        }
        
        // Se não tem query, retorna todos (já filtrados)
        if (!normalizedQuery) {
            return topics;
        }
        
        // Busca por nome e descrição
        return topics.filter(topic => {
            const topicName = normalizeForSearch(topic.name);
            const topicDesc = normalizeForSearch(topic.description);
            
            return topicName.includes(normalizedQuery) || 
                   topicDesc.includes(normalizedQuery);
        });
    },
    
    /**
     * Busca em anotações
     * @param {string} normalizedQuery - Query normalizada
     * @param {string} topicId - ID do tópico (filtro)
     * @returns {Array} Anotações encontradas
     */
    searchNotes(normalizedQuery, topicId = '') {
        let notes = DataManager.data.notes;
        
        // Aplica filtro de tópico
        if (topicId) {
            notes = notes.filter(note => note.topicId === topicId);
        }
        
        // Se não tem query, retorna todos (já filtrados)
        if (!normalizedQuery) {
            return notes;
        }
        
        // Busca por título, conteúdo e tags
        return notes.filter(note => {
            const noteTitle = normalizeForSearch(note.title);
            const noteContent = normalizeForSearch(note.content);
            const noteTags = note.tags.map(tag => normalizeForSearch(tag)).join(' ');
            
            return noteTitle.includes(normalizedQuery) || 
                   noteContent.includes(normalizedQuery) ||
                   noteTags.includes(normalizedQuery);
        });
    },
    
    /**
     * Busca por tag específica
     * @param {string} tag - Tag a buscar
     * @returns {Array} Anotações com essa tag
     */
    searchByTag(tag) {
        const normalizedTag = normalizeForSearch(tag);
        
        return DataManager.data.notes.filter(note => {
            return note.tags.some(t => normalizeForSearch(t) === normalizedTag);
        });
    },
    
    /**
     * Busca anotações favoritas
     * @param {string} query - Query opcional
     * @returns {Array} Anotações favoritas
     */
    searchFavorites(query = '') {
        let favorites = DataManager.getFavoriteNotes();
        
        if (!query) return favorites;
        
        const normalizedQuery = normalizeForSearch(query);
        
        return favorites.filter(note => {
            const noteTitle = normalizeForSearch(note.title);
            const noteContent = normalizeForSearch(note.content);
            
            return noteTitle.includes(normalizedQuery) || 
                   noteContent.includes(normalizedQuery);
        });
    },
    
    /**
     * Ordena resultados por relevância
     * @param {Array} items - Itens a ordenar
     * @param {string} query - Query de busca
     * @param {string} field - Campo principal (ex: 'name', 'title')
     * @returns {Array} Itens ordenados
     */
    sortByRelevance(items, query, field = 'name') {
        if (!query) return items;
        
        const normalizedQuery = normalizeForSearch(query);
        
        return [...items].sort((a, b) => {
            const aText = normalizeForSearch(a[field]);
            const bText = normalizeForSearch(b[field]);
            
            // Começa com a query = mais relevante
            const aStartsWith = aText.startsWith(normalizedQuery);
            const bStartsWith = bText.startsWith(normalizedQuery);
            
            if (aStartsWith && !bStartsWith) return -1;
            if (!aStartsWith && bStartsWith) return 1;
            
            // Ordem alfabética
            return aText.localeCompare(bText);
        });
    },
    
    /**
     * Destaca texto da busca (para UI)
     * @param {string} text - Texto original
     * @param {string} query - Query a destacar
     * @returns {string} HTML com highlights
     */
    highlightMatches(text, query) {
        if (!query || !text) return escapeHtml(text);
        
        const escapedText = escapeHtml(text);
        const normalizedQuery = normalizeForSearch(query);
        const normalizedText = normalizeForSearch(text);
        
        // Encontra posição da match
        const index = normalizedText.indexOf(normalizedQuery);
        
        if (index === -1) return escapedText;
        
        // Extrai a parte original (com acentos/maiúsculas)
        const before = escapedText.substring(0, index);
        const match = escapedText.substring(index, index + query.length);
        const after = escapedText.substring(index + query.length);
        
        return `${before}<mark class="search-highlight">${match}</mark>${after}`;
    },
    
    /**
     * Obtém sugestões de busca (autocomplete)
     * @param {string} query - Query parcial
     * @returns {Array} Sugestões
     */
    getSuggestions(query) {
        if (!query || query.length < 2) return [];
        
        const normalizedQuery = normalizeForSearch(query);
        const suggestions = new Set();
        
        // Sugestões de categorias
        DataManager.getCategories().forEach(cat => {
            if (normalizeForSearch(cat.name).includes(normalizedQuery)) {
                suggestions.add(cat.name);
            }
        });
        
        // Sugestões de tópicos
        DataManager.data.topics.forEach(topic => {
            if (normalizeForSearch(topic.name).includes(normalizedQuery)) {
                suggestions.add(topic.name);
            }
        });
        
        // Sugestões de tags
        DataManager.getAllTags().forEach(tag => {
            if (normalizeForSearch(tag).includes(normalizedQuery)) {
                suggestions.add(tag);
            }
        });
        
        return Array.from(suggestions).slice(0, 10); // Limita a 10
    },
    
    /**
     * Limpa busca e filtros
     */
    clear() {
        this.currentQuery = '';
        this.currentFilters = {
            categoryId: '',
            topicId: ''
        };
        
        console.log('🧹 Busca limpa');
    },
    
    /**
     * Busca avançada com múltiplos critérios
     * @param {Object} criteria - Critérios de busca
     * @returns {Object} Resultados
     */
    advancedSearch(criteria) {
        const {
            query = '',
            categoryId = '',
            topicId = '',
            tags = [],
            isFavorite = null,
            dateFrom = null,
            dateTo = null
        } = criteria;
        
        let notes = DataManager.data.notes;
        
        // Filtro por query
        if (query) {
            const normalizedQuery = normalizeForSearch(query);
            notes = notes.filter(note => {
                const title = normalizeForSearch(note.title);
                const content = normalizeForSearch(note.content);
                return title.includes(normalizedQuery) || content.includes(normalizedQuery);
            });
        }
        
        // Filtro por tópico
        if (topicId) {
            notes = notes.filter(note => note.topicId === topicId);
        }
        
        // Filtro por categoria (via tópico)
        if (categoryId) {
            const topicsInCategory = DataManager.getTopicsByCategoryId(categoryId);
            const topicIds = topicsInCategory.map(t => t.id);
            notes = notes.filter(note => topicIds.includes(note.topicId));
        }
        
        // Filtro por tags
        if (tags.length > 0) {
            notes = notes.filter(note => {
                return tags.some(tag => 
                    note.tags.some(noteTag => 
                        normalizeForSearch(noteTag) === normalizeForSearch(tag)
                    )
                );
            });
        }
        
        // Filtro por favorito
        if (isFavorite !== null) {
            notes = notes.filter(note => note.isFavorite === isFavorite);
        }
        
        // Filtro por data
        if (dateFrom) {
            const from = new Date(dateFrom);
            notes = notes.filter(note => new Date(note.createdAt) >= from);
        }
        
        if (dateTo) {
            const to = new Date(dateTo);
            notes = notes.filter(note => new Date(note.createdAt) <= to);
        }
        
        return {
            notes,
            count: notes.length,
            criteria
        };
    }
};

// CSS para highlight (adicionar dinamicamente)
const highlightStyle = document.createElement('style');
highlightStyle.textContent = `
    .search-highlight {
        background: linear-gradient(135deg, rgba(0, 255, 255, 0.3), rgba(255, 0, 255, 0.3));
        color: var(--text-primary);
        padding: 0.1rem 0.2rem;
        border-radius: 3px;
        font-weight: 600;
    }
`;
document.head.appendChild(highlightStyle);

// Torna disponível globalmente
window.Search = Search;