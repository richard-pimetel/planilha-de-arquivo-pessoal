/* ========================================
   DATA MANAGER - CRUD Operations
======================================== */

const DataManager = {
    // Dados em memória (carregados do Storage)
    data: null,
    
    /**
     * Inicializa o gerenciador
     */
    init() {
        this.data = Storage.load();
        console.log('🚀 DataManager inicializado');
    },
    
    /**
     * Salva dados atuais
     * @returns {boolean} Sucesso
     */
    save() {
        const success = Storage.save(this.data);
        
        // Faz backup automático
        if (success && BackupManager) {
            BackupManager.autoBackup(this.data);
        }
        
        return success;
    },
    
    // ========================================
    // CATEGORIAS
    // ========================================
    
    /**
     * Cria nova categoria
     * @param {string} name - Nome da categoria
     * @param {string} color - Cor (hex)
     * @param {string} icon - Ícone (classe Font Awesome)
     * @returns {Object} Categoria criada
     */
    createCategory(name, color = '#00ffff', icon = 'folder') {
        const category = {
            id: generateId('cat'),
            name: name.trim(),
            color: color,
            icon: icon,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.data.categories.push(category);
        this.save();
        
        console.log('✅ Categoria criada:', category);
        return category;
    },
    
    /**
     * Obtém todas as categorias
     * @returns {Array} Lista de categorias
     */
    getCategories() {
        return this.data.categories;
    },
    
    /**
     * Obtém categoria por ID
     * @param {string} id - ID da categoria
     * @returns {Object|null} Categoria ou null
     */
    getCategoryById(id) {
        return this.data.categories.find(cat => cat.id === id) || null;
    },
    
    /**
     * Atualiza categoria
     * @param {string} id - ID da categoria
     * @param {Object} updates - Campos a atualizar
     * @returns {Object|null} Categoria atualizada
     */
    updateCategory(id, updates) {
        const category = this.getCategoryById(id);
        if (!category) return null;
        
        Object.assign(category, updates, {
            updatedAt: new Date().toISOString()
        });
        
        this.save();
        console.log('✅ Categoria atualizada:', category);
        return category;
    },
    
    /**
     * Deleta categoria (e todos tópicos e notas relacionadas)
     * @param {string} id - ID da categoria
     * @returns {boolean} Sucesso
     */
    deleteCategory(id) {
        // Pega todos os tópicos da categoria
        const topicIds = this.getTopicsByCategoryId(id).map(t => t.id);
        
        // Deleta todas as notas desses tópicos
        topicIds.forEach(topicId => {
            this.data.notes = this.data.notes.filter(note => note.topicId !== topicId);
        });
        
        // Deleta todos os tópicos
        this.data.topics = this.data.topics.filter(topic => topic.categoryId !== id);
        
        // Deleta a categoria
        this.data.categories = this.data.categories.filter(cat => cat.id !== id);
        
        this.save();
        console.log('🗑️ Categoria deletada (e tópicos/notas relacionados):', id);
        return true;
    },
    
    /**
     * Conta tópicos de uma categoria
     * @param {string} categoryId - ID da categoria
     * @returns {number} Quantidade de tópicos
     */
    countTopicsInCategory(categoryId) {
        return this.data.topics.filter(t => t.categoryId === categoryId).length;
    },
    
    // ========================================
    // TÓPICOS
    // ========================================
    
    /**
     * Cria novo tópico
     * @param {string} categoryId - ID da categoria pai
     * @param {string} name - Nome do tópico
     * @param {string} description - Descrição (opcional)
     * @returns {Object} Tópico criado
     */
    createTopic(categoryId, name, description = '') {
        const topic = {
            id: generateId('top'),
            categoryId: categoryId,
            name: name.trim(),
            description: description.trim(),
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.data.topics.push(topic);
        this.save();
        
        console.log('✅ Tópico criado:', topic);
        return topic;
    },
    
    /**
     * Obtém tópicos de uma categoria
     * @param {string} categoryId - ID da categoria
     * @returns {Array} Lista de tópicos
     */
    getTopicsByCategoryId(categoryId) {
        return this.data.topics.filter(topic => topic.categoryId === categoryId);
    },
    
    /**
     * Obtém tópico por ID
     * @param {string} id - ID do tópico
     * @returns {Object|null} Tópico ou null
     */
    getTopicById(id) {
        return this.data.topics.find(topic => topic.id === id) || null;
    },
    
    /**
     * Atualiza tópico
     * @param {string} id - ID do tópico
     * @param {Object} updates - Campos a atualizar
     * @returns {Object|null} Tópico atualizado
     */
    updateTopic(id, updates) {
        const topic = this.getTopicById(id);
        if (!topic) return null;
        
        Object.assign(topic, updates, {
            updatedAt: new Date().toISOString()
        });
        
        this.save();
        console.log('✅ Tópico atualizado:', topic);
        return topic;
    },
    
    /**
     * Deleta tópico (e todas notas relacionadas)
     * @param {string} id - ID do tópico
     * @returns {boolean} Sucesso
     */
    deleteTopic(id) {
        // Deleta todas as notas desse tópico
        this.data.notes = this.data.notes.filter(note => note.topicId !== id);
        
        // Deleta o tópico
        this.data.topics = this.data.topics.filter(topic => topic.id !== id);
        
        this.save();
        console.log('🗑️ Tópico deletado (e notas relacionadas):', id);
        return true;
    },
    
    /**
     * Conta notas de um tópico
     * @param {string} topicId - ID do tópico
     * @returns {number} Quantidade de notas
     */
    countNotesInTopic(topicId) {
        return this.data.notes.filter(n => n.topicId === topicId).length;
    },
    
    // ========================================
    // ANOTAÇÕES
    // ========================================
    
    /**
     * Cria nova anotação
     * @param {string} topicId - ID do tópico pai
     * @param {string} title - Título
     * @param {string} content - Conteúdo
     * @param {Array} tags - Tags (opcional)
     * @returns {Object} Anotação criada
     */
    createNote(topicId, title, content, tags = []) {
        const note = {
            id: generateId('note'),
            topicId: topicId,
            title: title.trim(),
            content: content.trim(),
            tags: tags,
            isFavorite: false,
            reviewCount: 0,
            nextReview: null,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        this.data.notes.push(note);
        this.save();
        
        console.log('✅ Anotação criada:', note);
        return note;
    },
    
    /**
     * Obtém anotações de um tópico
     * @param {string} topicId - ID do tópico
     * @returns {Array} Lista de anotações
     */
    getNotesByTopicId(topicId) {
        return this.data.notes.filter(note => note.topicId === topicId);
    },
    
    /**
     * Obtém anotação por ID
     * @param {string} id - ID da anotação
     * @returns {Object|null} Anotação ou null
     */
    getNoteById(id) {
        return this.data.notes.find(note => note.id === id) || null;
    },
    
    /**
     * Atualiza anotação
     * @param {string} id - ID da anotação
     * @param {Object} updates - Campos a atualizar
     * @returns {Object|null} Anotação atualizada
     */
    updateNote(id, updates) {
        const note = this.getNoteById(id);
        if (!note) return null;
        
        Object.assign(note, updates, {
            updatedAt: new Date().toISOString()
        });
        
        this.save();
        console.log('✅ Anotação atualizada:', note);
        return note;
    },
    
    /**
     * Deleta anotação
     * @param {string} id - ID da anotação
     * @returns {boolean} Sucesso
     */
    deleteNote(id) {
        this.data.notes = this.data.notes.filter(note => note.id !== id);
        this.save();
        console.log('🗑️ Anotação deletada:', id);
        return true;
    },
    
    /**
     * Toggle favorito
     * @param {string} id - ID da anotação
     * @returns {Object|null} Anotação atualizada
     */
    toggleFavorite(id) {
        const note = this.getNoteById(id);
        if (!note) return null;
        
        note.isFavorite = !note.isFavorite;
        note.updatedAt = new Date().toISOString();
        
        this.save();
        return note;
    },
    
    /**
     * Incrementa contador de revisão
     * @param {string} id - ID da anotação
     * @returns {Object|null} Anotação atualizada
     */
    incrementReviewCount(id) {
        const note = this.getNoteById(id);
        if (!note) return null;
        
        note.reviewCount++;
        note.updatedAt = new Date().toISOString();
        
        this.save();
        return note;
    },
    
    /**
     * Obtém todas as anotações favoritas
     * @returns {Array} Lista de anotações favoritas
     */
    getFavoriteNotes() {
        return this.data.notes.filter(note => note.isFavorite);
    },
    
    /**
     * Obtém todas as tags únicas
     * @returns {Array} Lista de tags
     */
    getAllTags() {
        const allTags = this.data.notes.flatMap(note => note.tags || []);
        return [...new Set(allTags)].sort();
    },
    
    // ========================================
    // ESTATÍSTICAS
    // ========================================
    
    /**
     * Obtém estatísticas gerais
     * @returns {Object} Estatísticas
     */
    getStats() {
        return {
            totalCategories: this.data.categories.length,
            totalTopics: this.data.topics.length,
            totalNotes: this.data.notes.length,
            totalFavorites: this.getFavoriteNotes().length,
            totalTags: this.getAllTags().length,
            storageInfo: Storage.getStorageInfo()
        };
    }
};

// Torna disponível globalmente
window.DataManager = DataManager;