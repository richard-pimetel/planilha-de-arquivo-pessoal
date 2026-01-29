/* ========================================
   UI CONTROLLER - Manipulação do DOM
======================================== */

const UI = {
    // Elementos DOM (serão carregados no init)
    elements: {},
    
    // Estado atual da UI
    state: {
        selectedCategoryId: null,
        selectedTopicId: null,
        selectedNoteId: null,
        isSearchActive: false
    },
    
    // Paleta de cores para categorias
    colors: [
        '#00ffff', // Cyan
        '#ff00ff', // Magenta
        '#bd00ff', // Purple
        '#0099ff', // Blue
        '#00ff88', // Green
        '#ff6600', // Orange
        '#ff0080', // Pink
        '#ffff00', // Yellow
    ],
    
    // Ícones disponíveis
    icons: [
        'folder', 'book', 'code', 'database', 'server',
        'laptop-code', 'brain', 'lightbulb', 'rocket', 'star',
        'heart', 'bookmark', 'tag', 'flag', 'chess'
    ],
    
    /**
     * Inicializa o controlador de UI
     */
    init() {
        this.cacheElements();
        this.attachEventListeners();
        this.render();
        
        console.log('🎨 UI Controller inicializado');
    },
    
    /**
     * Cacheia elementos DOM
     */
    cacheElements() {
        this.elements = {
            // Search
            searchInput: document.getElementById('searchInput'),
            btnClearSearch: document.getElementById('btnClearSearch'),
            filterCategory: document.getElementById('filterCategory'),
            filterTopic: document.getElementById('filterTopic'),
            
            // Categories
            categoriesList: document.getElementById('categoriesList'),
            btnAddCategory: document.getElementById('btnAddCategory'),
            
            // Topics
            topicsList: document.getElementById('topicsList'),
            topicsSectionTitle: document.getElementById('topicsSectionTitle'),
            btnAddTopic: document.getElementById('btnAddTopic'),
            topicViewer: document.getElementById('topicViewer'),
            topicViewerContent: document.getElementById('topicViewerContent'),
            btnBackToTopics: document.getElementById('btnBackToTopics'),
            btnEditTopic: document.getElementById('btnEditTopic'),
            btnDeleteTopicViewer: document.getElementById('btnDeleteTopicViewer'),
            btnAddNoteFromTopic: document.getElementById('btnAddNoteFromTopic'),
            topicNotesList: document.getElementById('topicNotesList'),
            
            // Notes
            notesList: document.getElementById('notesList'),
            notesSectionTitle: document.getElementById('notesSectionTitle'),
            btnAddNote: document.getElementById('btnAddNote'),
            noteViewer: document.getElementById('noteViewer'),
            noteViewerContent: document.getElementById('noteViewerContent'),
            btnBackToNotesList: document.getElementById('btnBackToNotesList'),
            btnBackToHome: document.getElementById('btnBackToHome'),
            btnEditNote: document.getElementById('btnEditNote'),
            btnDeleteNote: document.getElementById('btnDeleteNote'),
            btnFavoriteNote: document.getElementById('btnFavoriteNote'),
            
            // Modal
            modal: document.getElementById('modal'),
            modalOverlay: document.getElementById('modalOverlay'),
            modalTitle: document.getElementById('modalTitle'),
            modalBody: document.getElementById('modalBody'),
            modalFooter: document.getElementById('modalFooter'),
            btnCloseModal: document.getElementById('btnCloseModal'),
            
            // Header actions
            btnExport: document.getElementById('btnExport'),
            btnImport: document.getElementById('btnImport'),
            btnStats: document.getElementById('btnStats'),
            btnHome: document.getElementById('btnHome'),
            btnBackupTxt: document.getElementById('btnBackupTxt'),
            
            // Toast
            toastContainer: document.getElementById('toastContainer')
        };
    },
    
    /**
     * Anexa event listeners
     */
    attachEventListeners() {
        // Search
        this.elements.searchInput.addEventListener('input', 
            debounce(() => this.handleSearch(), 300)
        );
        
        this.elements.btnClearSearch.addEventListener('click', () => {
            this.clearSearch();
        });
        
        this.elements.filterCategory.addEventListener('change', () => {
            this.handleFilterChange();
        });
        
        this.elements.filterTopic.addEventListener('change', () => {
            this.handleFilterChange();
        });
        
        // Categories
        this.elements.btnAddCategory.addEventListener('click', () => {
            this.showCategoryModal();
        });
        
        // Topics
        this.elements.btnAddTopic.addEventListener('click', () => {
            this.showTopicModal();
        });
        
        this.elements.btnBackToTopics.addEventListener('click', () => {
            this.closeTopicViewer();
        });
        
        this.elements.btnEditTopic.addEventListener('click', () => {
            this.editCurrentTopic();
        });
        
        this.elements.btnDeleteTopicViewer.addEventListener('click', () => {
            this.deleteCurrentTopic();
        });
        
        this.elements.btnAddNoteFromTopic.addEventListener('click', () => {
            this.showNoteModal();
        });
        
        // Notes
        this.elements.btnAddNote.addEventListener('click', () => {
            this.showNoteModal();
        });
        
        this.elements.btnBackToNotesList.addEventListener('click', () => {
            this.closeNoteViewer();
        });
        
        this.elements.btnBackToHome.addEventListener('click', () => {
            this.goToHome();
        });
        
        this.elements.btnEditNote.addEventListener('click', () => {
            this.editCurrentNote();
        });
        
        this.elements.btnDeleteNote.addEventListener('click', () => {
            this.deleteCurrentNote();
        });
        
        this.elements.btnFavoriteNote.addEventListener('click', () => {
            this.toggleCurrentNoteFavorite();
        });
        
        // Modal
        this.elements.btnCloseModal.addEventListener('click', () => {
            this.closeModal();
        });
        
        this.elements.modalOverlay.addEventListener('click', () => {
            this.closeModal();
        });
        
        // Header actions
        this.elements.btnHome.addEventListener('click', () => {
            this.goToHome();
        });
        
        this.elements.btnBackupTxt.addEventListener('click', () => {
            this.downloadBackupTxt();
        });
        
        this.elements.btnExport.addEventListener('click', () => {
            this.exportData();
        });
        
        this.elements.btnImport.addEventListener('click', () => {
            this.importData();
        });
        
        this.elements.btnStats.addEventListener('click', () => {
            this.showStats();
        });
        
        // Atalhos de teclado
        document.addEventListener('keydown', (e) => {
            // ESC fecha modal, topic viewer ou note viewer
            if (e.key === 'Escape') {
                if (this.elements.modal.classList.contains('active')) {
                    this.closeModal();
                } else if (this.elements.topicViewer.style.display !== 'none') {
                    this.closeTopicViewer();
                } else if (this.elements.noteViewer.style.display !== 'none') {
                    this.closeNoteViewer();
                }
            }
            
            // Ctrl/Cmd + K abre busca
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.elements.searchInput.focus();
            }
        });
    },
    
    /**
     * Renderiza toda a UI
     */
    render() {
        this.renderCategories();
        this.updateFilterSelects();
    },
    
    // ========================================
    // CATEGORIAS
    // ========================================
    
    /**
     * Renderiza lista de categorias
     */
    renderCategories(categories = null) {
        const cats = categories || DataManager.getCategories();
        const container = this.elements.categoriesList;
        
        if (cats.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-folder-open"></i>
                    <p>Nenhuma categoria ainda</p>
                    <small>Clique no + para criar</small>
                </div>
            `;
            return;
        }
        
        container.innerHTML = cats.map((cat, index) => {
            const topicCount = DataManager.countTopicsInCategory(cat.id);
            const isActive = cat.id === this.state.selectedCategoryId;
            
            return `
                <div class="category-card ${isActive ? 'active' : ''}" 
                     data-id="${cat.id}"
                     style="animation-delay: ${index * 0.05}s">
                    <div class="category-icon" style="background: ${cat.color}20; color: ${cat.color}">
                        <i class="fas fa-${cat.icon}"></i>
                    </div>
                    <div class="category-info">
                        <div class="category-name">${escapeHtml(cat.name)}</div>
                        <div class="category-count">${topicCount} tópico${topicCount !== 1 ? 's' : ''}</div>
                    </div>
                    <div class="category-actions">
                        <button class="btn-edit-category" data-id="${cat.id}" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete-category" data-id="${cat.id}" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
        
        // Event listeners dos cards
        container.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', (e) => {
                // Ignora cliques nos botões de ação
                if (e.target.closest('.category-actions')) return;
                
                const id = card.dataset.id;
                this.selectCategory(id);
            });
        });
        
        // Event listeners dos botões
        container.querySelectorAll('.btn-edit-category').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.showCategoryModal(id);
            });
        });
        
        container.querySelectorAll('.btn-delete-category').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.deleteCategory(id);
            });
        });
    },
    
    /**
     * Seleciona uma categoria
     */
    selectCategory(categoryId) {
        this.state.selectedCategoryId = categoryId;
        this.state.selectedTopicId = null;
        this.state.selectedNoteId = null;
        
        const category = DataManager.getCategoryById(categoryId);
        
        // Atualiza visual
        this.renderCategories();
        this.renderTopics();
        this.renderNotes([]);
        
        // Atualiza título
        this.elements.topicsSectionTitle.innerHTML = `
            <i class="fas fa-book"></i>
            ${escapeHtml(category.name)}
        `;
        
        // Mostra botão de adicionar tópico
        this.elements.btnAddTopic.style.display = 'flex';
        
        // Esconde botão de adicionar nota
        this.elements.btnAddNote.style.display = 'none';
        
        console.log('📁 Categoria selecionada:', category.name);
    },
    
    /**
     * Deleta categoria
     */
    deleteCategory(categoryId) {
        const category = DataManager.getCategoryById(categoryId);
        const topicCount = DataManager.countTopicsInCategory(categoryId);
        
        let message = `Tem certeza que deseja excluir "${category.name}"?`;
        if (topicCount > 0) {
            message += `\n\n⚠️ Esta ação também excluirá ${topicCount} tópico(s) e todas as anotações relacionadas!`;
        }
        
        if (confirmAction(message)) {
            DataManager.deleteCategory(categoryId);
            
            // Limpa seleção se era a categoria selecionada
            if (this.state.selectedCategoryId === categoryId) {
                this.state.selectedCategoryId = null;
                this.state.selectedTopicId = null;
                this.state.selectedNoteId = null;
            }
            
            this.render();
            this.showToast('Categoria excluída', 'success');
        }
    },
    
    // ========================================
    // TÓPICOS
    // ========================================
    
    /**
     * Renderiza lista de tópicos
     */
    renderTopics(topics = null) {
        const container = this.elements.topicsList;
        
        if (!this.state.selectedCategoryId) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-arrow-left"></i>
                    <p>Selecione uma categoria ao lado</p>
                </div>
            `;
            return;
        }
        
        const tops = topics || DataManager.getTopicsByCategoryId(this.state.selectedCategoryId);
        
        if (tops.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-book-open"></i>
                    <p>Nenhum tópico nesta categoria</p>
                    <small>Clique em "Novo Tópico" para criar</small>
                </div>
            `;
            return;
        }
        
        container.innerHTML = tops.map((topic, index) => {
            const noteCount = DataManager.countNotesInTopic(topic.id);
            const isActive = topic.id === this.state.selectedTopicId;
            
            return `
                <div class="topic-card ${isActive ? 'active' : ''}" 
                     data-id="${topic.id}"
                     style="animation-delay: ${index * 0.05}s">
                    <div class="topic-header">
                        <div class="topic-name">${escapeHtml(topic.name)}</div>
                        <div class="topic-actions">
                            <button class="btn-edit-topic" data-id="${topic.id}" title="Editar">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-delete-topic" data-id="${topic.id}" title="Excluir">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    ${topic.description ? `
                        <div class="topic-description">${escapeHtml(topic.description)}</div>
                    ` : ''}
                    <div class="topic-meta">
                        <span><i class="fas fa-sticky-note"></i> ${noteCount} anotaç${noteCount !== 1 ? 'ões' : 'ão'}</span>
                        <span><i class="fas fa-clock"></i> ${formatDate(topic.updatedAt)}</span>
                    </div>
                </div>
            `;
        }).join('');
        
        // Event listeners
        container.querySelectorAll('.topic-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.topic-actions')) return;
                
                const id = card.dataset.id;
                this.selectTopic(id);
            });
        });
        
        container.querySelectorAll('.btn-edit-topic').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.showTopicModal(id);
            });
        });
        
        container.querySelectorAll('.btn-delete-topic').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.deleteTopic(id);
            });
        });
    },
    
    /**
     * Seleciona um tópico
     */
    selectTopic(topicId) {
        this.state.selectedTopicId = topicId;
        this.state.selectedNoteId = null;
        
        const topic = DataManager.getTopicById(topicId);
        
        // Mostra o visualizador de tópico
        this.viewTopic(topicId);
        
        console.log('📖 Tópico selecionado:', topic.name);
    },
    
    /**
     * Visualiza um tópico com seus detalhes e anotações
     */
    viewTopic(topicId) {
        const topic = DataManager.getTopicById(topicId);
        if (!topic) return;
        
        this.state.selectedTopicId = topicId;
        
        // Renderiza detalhes do tópico
        this.elements.topicViewerContent.innerHTML = `
            <div class="topic-viewer-title">${escapeHtml(topic.name)}</div>
            ${topic.description ? `
                <div class="topic-viewer-description">
                    <h4>Descrição</h4>
                    <p>${escapeHtml(topic.description)}</p>
                </div>
            ` : ''}
            <div class="topic-viewer-info">
                <div class="info-item">
                    <i class="fas fa-sticky-note"></i>
                    <span><strong>${DataManager.countNotesInTopic(topicId)}</strong> anotações</span>
                </div>
                <div class="info-item">
                    <i class="fas fa-calendar"></i>
                    <span>Criado em <strong>${formatDate(topic.createdAt)}</strong></span>
                </div>
                <div class="info-item">
                    <i class="fas fa-sync"></i>
                    <span>Atualizado em <strong>${formatDate(topic.updatedAt)}</strong></span>
                </div>
            </div>
        `;
        
        // Renderiza anotações do tópico
        this.renderTopicNotes();
        
        // Esconde a lista de tópicos e mostra o visualizador
        this.elements.topicsList.style.display = 'none';
        this.elements.topicViewer.style.display = 'block';
        
        // Esconde notes list se estiver visível
        this.elements.notesList.style.display = 'none';
        this.elements.noteViewer.style.display = 'none';
        
        console.log('👁️ Visualizando tópico:', topic.name);
    },
    
    /**
     * Renderiza anotações dentro do visualizador de tópico
     */
    renderTopicNotes() {
        if (!this.state.selectedTopicId) return;
        
        const container = this.elements.topicNotesList;
        const notes = DataManager.getNotesByTopicId(this.state.selectedTopicId);
        
        if (notes.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-alt"></i>
                    <p>Nenhuma anotação neste tópico</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = notes.map((note, index) => {
            const preview = truncateText(note.content, 100);
            
            return `
                <div class="topic-note-card" data-id="${note.id}" style="animation-delay: ${index * 0.05}s">
                    <div class="note-card-header">
                        <div class="note-card-title">${escapeHtml(note.title)}</div>
                        ${note.isFavorite ? '<i class="fas fa-star note-favorite"></i>' : ''}
                    </div>
                    <div class="note-card-preview">${escapeHtml(preview)}</div>
                    <div class="note-card-meta">
                        <span><i class="fas fa-clock"></i> ${formatDate(note.updatedAt)}</span>
                    </div>
                </div>
            `;
        }).join('');
        
        // Event listeners para as anotações
        container.querySelectorAll('.topic-note-card').forEach(card => {
            card.addEventListener('click', (e) => {
                const id = card.dataset.id;
                this.viewNoteFromTopic(id);
            });
        });
    },
    
    /**
     * Visualiza uma anotação a partir da visualização de tópico
     */
    viewNoteFromTopic(noteId) {
        const note = DataManager.getNoteById(noteId);
        if (!note) return;
        
        this.state.selectedNoteId = noteId;
        
        // Incrementa contador de revisão
        DataManager.incrementReviewCount(noteId);
        
        // Monta conteúdo
        this.elements.noteViewerContent.innerHTML = `
            <div class="note-viewer-title">${escapeHtml(note.title)}</div>
            <div class="note-viewer-body">${note.content}</div>
            ${note.tags.length > 0 ? `
                <div class="note-viewer-tags">
                    ${note.tags.map(tag => `
                        <span class="tag">#${escapeHtml(tag)}</span>
                    `).join('')}
                </div>
            ` : ''}
            <div class="note-viewer-meta">
                <div><strong>Criado:</strong> ${formatDate(note.createdAt)}</div>
                <div><strong>Atualizado:</strong> ${formatDate(note.updatedAt)}</div>
                <div><strong>Revisões:</strong> ${note.reviewCount || 0}</div>
            </div>
        `;
        
        // Atualiza botão de favorito
        if (note.isFavorite) {
            this.elements.btnFavoriteNote.classList.add('active');
            this.elements.btnFavoriteNote.innerHTML = '<i class="fas fa-star"></i>';
        } else {
            this.elements.btnFavoriteNote.classList.remove('active');
            this.elements.btnFavoriteNote.innerHTML = '<i class="far fa-star"></i>';
        }
        
        // Esconde tópico e mostra nota
        this.elements.topicViewer.style.display = 'none';
        this.elements.noteViewer.style.display = 'block';
        
        console.log('�️ Visualizando nota:', note.title);
    },
    
    /**
     * Fecha o visualizador de tópico
     */
    closeTopicViewer() {
        this.elements.topicViewer.style.display = 'none';
        this.elements.topicsList.style.display = 'block';
        this.elements.notesList.style.display = 'none';
        this.elements.noteViewer.style.display = 'none';
        
        this.state.selectedNoteId = null;
        this.renderTopics();
    },
    
    /**
     * Edita o tópico atual
     */
    editCurrentTopic() {
        if (!this.state.selectedTopicId) return;
        this.showTopicModal(this.state.selectedTopicId);
    },
    
    /**
     * Deleta o tópico atual
     */
    deleteCurrentTopic() {
        if (!this.state.selectedTopicId) return;
        
        const topic = DataManager.getTopicById(this.state.selectedTopicId);
        const noteCount = DataManager.countNotesInTopic(this.state.selectedTopicId);
        
        let message = `Tem certeza que deseja excluir "${topic.name}"?`;
        if (noteCount > 0) {
            message += `\n\n⚠️ Esta ação também excluirá ${noteCount} anotaç${noteCount !== 1 ? 'ões' : 'ão'}!`;
        }
        
        if (confirmAction(message)) {
            DataManager.deleteTopic(this.state.selectedTopicId);
            
            this.state.selectedTopicId = null;
            this.state.selectedNoteId = null;
            
            this.closeTopicViewer();
            this.render();
            this.showToast('Tópico excluído', 'success');
        }
    },
    
    /**
     * Deleta um tópico da lista
     */
    deleteTopic(topicId) {
        const topic = DataManager.getTopicById(topicId);
        const noteCount = DataManager.countNotesInTopic(topicId);
        
        let message = `Tem certeza que deseja excluir "${topic.name}"?`;
        if (noteCount > 0) {
            message += `\n\n⚠️ Esta ação também excluirá ${noteCount} anotaç${noteCount !== 1 ? 'ões' : 'ão'}!`;
        }
        
        if (confirmAction(message)) {
            DataManager.deleteTopic(topicId);
            
            // Limpa seleção se era o tópico selecionado
            if (this.state.selectedTopicId === topicId) {
                this.state.selectedTopicId = null;
                this.state.selectedNoteId = null;
            }
            
            this.renderTopics();
            this.renderNotes([]);
            this.showToast('Tópico excluído', 'success');
        }
    },

    // ========================================
    // ANOTAÇÕES
    // ========================================
    
    /**
     * Renderiza lista de anotações
     */
    renderNotes(notes = null) {
        const container = this.elements.notesList;
        
        if (!this.state.selectedTopicId) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-arrow-left"></i>
                    <p>Selecione um tópico ao lado</p>
                </div>
            `;
            return;
        }
        
        const noteList = notes || DataManager.getNotesByTopicId(this.state.selectedTopicId);
        
        if (noteList.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-file-alt"></i>
                    <p>Nenhuma anotação neste tópico</p>
                    <small>Clique em "Nova Anotação" para criar</small>
                </div>
            `;
            return;
        }
        
        container.innerHTML = noteList.map((note, index) => {
            const preview = truncateText(note.content, 150);
            
            return `
                <div class="note-card" data-id="${note.id}" style="animation-delay: ${index * 0.05}s">
                    <div class="note-header">
                        <div class="note-title">${escapeHtml(note.title)}</div>
                        ${note.isFavorite ? '<i class="fas fa-star note-favorite"></i>' : ''}
                    </div>
                    <div class="note-preview">${escapeHtml(preview)}</div>
                    ${note.tags.length > 0 ? `
                        <div class="note-tags">
                            ${note.tags.map(tag => `
                                <span class="tag">#${escapeHtml(tag)}</span>
                            `).join('')}
                        </div>
                    ` : ''}
                    <div class="note-meta">
                        <div class="note-date">
                            <i class="fas fa-clock"></i>
                            ${formatDate(note.updatedAt)}
                        </div>
                        <div class="note-actions">
                            <button class="btn-view-note" data-id="${note.id}" title="Visualizar">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-edit-note-card" data-id="${note.id}" title="Editar">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn-delete-note-card" data-id="${note.id}" title="Excluir">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        
        // Event listeners
        container.querySelectorAll('.note-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.note-actions')) return;
                
                const id = card.dataset.id;
                this.viewNote(id);
            });
        });
        
        container.querySelectorAll('.btn-view-note').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.viewNote(id);
            });
        });
        
        container.querySelectorAll('.btn-edit-note-card').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.showNoteModal(id);
            });
        });
        
        container.querySelectorAll('.btn-delete-note-card').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                this.deleteNote(id);
            });
        });
    },
    
    /**
     * Visualiza uma anotação
     */
    viewNote(noteId) {
        const note = DataManager.getNoteById(noteId);
        if (!note) return;
        
        this.state.selectedNoteId = noteId;
        
        // Incrementa contador de revisão
        DataManager.incrementReviewCount(noteId);
        
        // Monta conteúdo
        this.elements.noteViewerContent.innerHTML = `
            <div class="note-viewer-title">${escapeHtml(note.title)}</div>
            <div class="note-viewer-body">${escapeHtml(note.content)}</div>
            ${note.tags.length > 0 ? `
                <div class="note-viewer-tags">
                    ${note.tags.map(tag => `
                        <span class="tag">#${escapeHtml(tag)}</span>
                    `).join('')}
                </div>
            ` : ''}
            <div class="note-viewer-meta">
                <span><i class="fas fa-calendar-plus"></i> Criado: ${formatDateTime(note.createdAt)}</span>
                <span><i class="fas fa-calendar-edit"></i> Atualizado: ${formatDateTime(note.updatedAt)}</span>
                <span><i class="fas fa-eye"></i> Revisões: ${note.reviewCount}</span>
            </div>
        `;
        
        // Atualiza ícone de favorito
        const favIcon = this.elements.btnFavoriteNote.querySelector('i');
        if (note.isFavorite) {
            favIcon.classList.remove('far');
            favIcon.classList.add('fas');
        } else {
            favIcon.classList.remove('fas');
            favIcon.classList.add('far');
        }
        
        // Mostra viewer
        this.elements.noteViewer.style.display = 'flex';
        this.elements.notesList.style.display = 'none';
        
        console.log('👁️ Visualizando anotação:', note.title);
    },
    
    /**
     * Fecha visualizador de anotação
     */
    closeNoteViewer() {
        this.state.selectedNoteId = null;
        this.elements.noteViewer.style.display = 'none';
        this.elements.notesList.style.display = 'flex';
    },
    
    /**
     * Edita anotação atual (do viewer)
     */
    editCurrentNote() {
        if (!this.state.selectedNoteId) return;
        this.closeNoteViewer();
        this.showNoteModal(this.state.selectedNoteId);
    },
    
    /**
     * Deleta anotação atual (do viewer)
     */
    deleteCurrentNote() {
        if (!this.state.selectedNoteId) return;
        this.deleteNote(this.state.selectedNoteId);
        this.closeNoteViewer();
    },
    
    /**
     * Toggle favorito da anotação atual
     */
    toggleCurrentNoteFavorite() {
        if (!this.state.selectedNoteId) return;
        
        const note = DataManager.toggleFavorite(this.state.selectedNoteId);
        
        // Atualiza ícone
        const favIcon = this.elements.btnFavoriteNote.querySelector('i');
        if (note.isFavorite) {
            favIcon.classList.remove('far');
            favIcon.classList.add('fas');
            this.showToast('Adicionado aos favoritos', 'success');
        } else {
            favIcon.classList.remove('fas');
            favIcon.classList.add('far');
            this.showToast('Removido dos favoritos', 'info');
        }
        
        // Atualiza lista
        this.renderNotes();
    },
    
    /**
     * Deleta anotação
     */
    deleteNote(noteId) {
        const note = DataManager.getNoteById(noteId);
        
        if (confirmAction(`Tem certeza que deseja excluir "${note.title}"?`)) {
            DataManager.deleteNote(noteId);
            this.renderNotes();
            this.showToast('Anotação excluída', 'success');
        }
    },
    
    /**
     * Volta para a tela principal (home)
     */
    goToHome() {
        this.state.selectedCategoryId = null;
        this.state.selectedTopicId = null;
        this.state.selectedNoteId = null;
        
        // Esconde todos os visualizadores
        this.elements.topicViewer.style.display = 'none';
        this.elements.noteViewer.style.display = 'none';
        
        // Mostra lista de categorias
        this.elements.topicsList.style.display = 'block';
        this.elements.notesList.style.display = 'block';
        
        // Reseta os títulos
        this.elements.topicsSectionTitle.innerHTML = `
            <i class="fas fa-book"></i>
            Selecione uma categoria
        `;
        
        this.elements.notesSectionTitle.innerHTML = `
            <i class="fas fa-sticky-note"></i>
            Selecione um tópico
        `;
        
        // Esconde botões de adicionar
        this.elements.btnAddTopic.style.display = 'none';
        this.elements.btnAddNote.style.display = 'none';
        
        // Renderiza categorias
        this.render();
        
        this.showToast('Voltando para início', 'info');
    },
    
    // ========================================
    // MODAIS
    // ========================================
    
    /**
     * Mostra modal de categoria
     */
    showCategoryModal(categoryId = null) {
        const isEdit = !!categoryId;
        const category = isEdit ? DataManager.getCategoryById(categoryId) : null;
        
        this.elements.modalTitle.innerHTML = `
            <i class="fas fa-folder"></i>
            ${isEdit ? 'Editar Categoria' : 'Nova Categoria'}
        `;
        
        this.elements.modalBody.innerHTML = `
            <div class="form-group">
                <label class="form-label required">Nome da Categoria</label>
                <input 
                    type="text" 
                    id="categoryName" 
                    class="form-input" 
                    placeholder="Ex: Front-end, Back-end..."
                    value="${isEdit ? escapeHtml(category.name) : ''}"
                    maxlength="50"
                    required
                >
            </div>
            
            <div class="form-group">
                <label class="form-label">Cor</label>
                <div class="color-picker-group" id="colorPicker">
                    ${this.colors.map(color => `
                        <div 
                            class="color-option ${isEdit && category.color === color ? 'selected' : ''}" 
                            data-color="${color}"
                            style="background: ${color}"
                        ></div>
                    `).join('')}
                </div>
            </div>
            
            <div class="form-group">
                <label class="form-label">Ícone</label>
                <div class="icon-picker-group" id="iconPicker">
                    ${this.icons.map(icon => `
                        <div 
                            class="icon-option ${isEdit && category.icon === icon ? 'selected' : ''}" 
                            data-icon="${icon}"
                        >
                            <i class="fas fa-${icon}"></i>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        this.elements.modalFooter.innerHTML = `
            <button class="btn-secondary" id="btnCancelModal">Cancelar</button>
            <button class="btn-primary" id="btnSaveCategory">
                <i class="fas fa-save"></i>
                ${isEdit ? 'Salvar' : 'Criar'}
            </button>
        `;
        
        this.openModal();
        
        // Focus no input
        setTimeout(() => document.getElementById('categoryName').focus(), 100);
        
        // Event listeners
        let selectedColor = isEdit ? category.color : this.colors[0];
        let selectedIcon = isEdit ? category.icon : this.icons[0];
        
        // Color picker
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                selectedColor = option.dataset.color;
            });
        });
        
        // Icon picker
        document.querySelectorAll('.icon-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.icon-option').forEach(o => o.classList.remove('selected'));
                option.classList.add('selected');
                selectedIcon = option.dataset.icon;
            });
        });
        
        // Botões
        document.getElementById('btnCancelModal').addEventListener('click', () => {
            this.closeModal();
        });
        
        document.getElementById('btnSaveCategory').addEventListener('click', () => {
            const name = document.getElementById('categoryName').value.trim();
            
            if (!name) {
                this.showToast('Nome é obrigatório', 'error');
                return;
            }
            
            if (isEdit) {
                DataManager.updateCategory(categoryId, { name, color: selectedColor, icon: selectedIcon });
                this.showToast('Categoria atualizada', 'success');
            } else {
                DataManager.createCategory(name, selectedColor, selectedIcon);
                this.showToast('Categoria criada', 'success');
            }
            
            this.closeModal();
            this.renderCategories();
            this.updateFilterSelects();
        });
        
        // Enter para salvar
        document.getElementById('categoryName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('btnSaveCategory').click();
            }
        });
    },
    
    /**
     * Mostra modal de tópico
     */
    showTopicModal(topicId = null) {
        if (!this.state.selectedCategoryId && !topicId) {
            this.showToast('Selecione uma categoria primeiro', 'warning');
            return;
        }
        
        const isEdit = !!topicId;
        const topic = isEdit ? DataManager.getTopicById(topicId) : null;
        
        this.elements.modalTitle.innerHTML = `
            <i class="fas fa-book"></i>
            ${isEdit ? 'Editar Tópico' : 'Novo Tópico'}
        `;
        
        this.elements.modalBody.innerHTML = `
            <div class="form-group">
                <label class="form-label required">Nome do Tópico</label>
                <input 
                    type="text" 
                    id="topicName" 
                    class="form-input" 
                    placeholder="Ex: React Hooks, REST API..."
                    value="${isEdit ? escapeHtml(topic.name) : ''}"
                    maxlength="100"
                    required
                >
            </div>
            
            <div class="form-group">
                <label class="form-label">Descrição (opcional)</label>
                <textarea 
                    id="topicDescription" 
                    class="form-textarea" 
                    placeholder="Uma breve descrição sobre este tópico..."
                    maxlength="500"
                >${isEdit ? escapeHtml(topic.description) : ''}</textarea>
            </div>
        `;
        
        this.elements.modalFooter.innerHTML = `
            <button class="btn-secondary" id="btnCancelModal">Cancelar</button>
            <button class="btn-primary" id="btnSaveTopic">
                <i class="fas fa-save"></i>
                ${isEdit ? 'Salvar' : 'Criar'}
            </button>
        `;
        
        this.openModal();
        
        // Focus no input
        setTimeout(() => document.getElementById('topicName').focus(), 100);
        
        // Event listeners
        document.getElementById('btnCancelModal').addEventListener('click', () => {
            this.closeModal();
        });
        
        document.getElementById('btnSaveTopic').addEventListener('click', () => {
            const name = document.getElementById('topicName').value.trim();
            const description = document.getElementById('topicDescription').value.trim();
            
            if (!name) {
                this.showToast('Nome é obrigatório', 'error');
                return;
            }
            
            if (isEdit) {
                DataManager.updateTopic(topicId, { name, description });
                this.showToast('Tópico atualizado', 'success');
            } else {
                DataManager.createTopic(this.state.selectedCategoryId, name, description);
                this.showToast('Tópico criado', 'success');
            }
            
            this.closeModal();
            this.renderTopics();
            this.updateFilterSelects();
        });
        
        // Enter para salvar (só no input, não no textarea)
        document.getElementById('topicName').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                document.getElementById('btnSaveTopic').click();
            }
        });
    },
    
    /**
     * Mostra modal de anotação
     */
    showNoteModal(noteId = null) {
        if (!this.state.selectedTopicId && !noteId) {
            this.showToast('Selecione um tópico primeiro', 'warning');
            return;
        }
        
        const isEdit = !!noteId;
        const note = isEdit ? DataManager.getNoteById(noteId) : null;
        
        this.elements.modalTitle.innerHTML = `
            <i class="fas fa-sticky-note"></i>
            ${isEdit ? 'Editar Anotação' : 'Nova Anotação'}
        `;
        
        this.elements.modalBody.innerHTML = `
            <div class="form-group">
                <label class="form-label required">Título</label>
                <input 
                    type="text" 
                    id="noteTitle" 
                    class="form-input" 
                    placeholder="Ex: useState - Gerenciamento de Estado"
                    value="${isEdit ? escapeHtml(note.title) : ''}"
                    maxlength="200"
                    required
                >
            </div>
            
            <div class="form-group">
                <label class="form-label required">Conteúdo</label>
                <textarea 
                    id="noteContent" 
                    class="form-textarea" 
                    placeholder="Digite aqui suas anotações..."
                    style="min-height: 300px;"
                    required
                >${isEdit ? escapeHtml(note.content) : ''}</textarea>
            </div>
            
            <div class="form-group">
                <label class="form-label">Tags (pressione Enter para adicionar)</label>
                <div class="tags-input-container" id="tagsContainer">
                    ${isEdit ? note.tags.map(tag => `
                        <div class="tag-item">
                            ${escapeHtml(tag)}
                            <button type="button" data-tag="${escapeHtml(tag)}">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `).join('') : ''}
                    <input 
                        type="text" 
                        class="tag-input" 
                        id="tagInput"
                        placeholder="Adicionar tag..."
                    >
                </div>
            </div>
        `;
        
        this.elements.modalFooter.innerHTML = `
            <button class="btn-secondary" id="btnCancelModal">Cancelar</button>
            <button class="btn-primary" id="btnSaveNote">
                <i class="fas fa-save"></i>
                ${isEdit ? 'Salvar' : 'Criar'}
            </button>
        `;
        
        this.openModal();
        
        // Focus no input
        setTimeout(() => document.getElementById('noteTitle').focus(), 100);
        
        // Gerenciamento de tags
        const tags = isEdit ? [...note.tags] : [];
        const tagsContainer = document.getElementById('tagsContainer');
        const tagInput = document.getElementById('tagInput');
        
        const updateTags = () => {
            const existingTags = tagsContainer.querySelectorAll('.tag-item');
            existingTags.forEach(tag => tag.remove());
            
            tags.forEach(tag => {
                const tagElement = document.createElement('div');
                tagElement.className = 'tag-item';
                tagElement.innerHTML = `
                    ${escapeHtml(tag)}
                    <button type="button" data-tag="${escapeHtml(tag)}">
                        <i class="fas fa-times"></i>
                    </button>
                `;
                tagsContainer.insertBefore(tagElement, tagInput);
                
                tagElement.querySelector('button').addEventListener('click', () => {
                    const index = tags.indexOf(tag);
                    if (index > -1) tags.splice(index, 1);
                    updateTags();
                });
            });
        };
        
        tagInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                const tag = tagInput.value.trim().toLowerCase();
                
                if (tag && !tags.includes(tag)) {
                    tags.push(tag);
                    updateTags();
                    tagInput.value = '';
                }
            }
        });
        
        // Event listeners dos botões de remover tag existentes
        tagsContainer.querySelectorAll('.tag-item button').forEach(btn => {
            btn.addEventListener('click', () => {
                const tag = btn.dataset.tag;
                const index = tags.indexOf(tag);
                if (index > -1) tags.splice(index, 1);
                updateTags();
            });
        });
        
        // Event listeners
        document.getElementById('btnCancelModal').addEventListener('click', () => {
            this.closeModal();
        });
        
        document.getElementById('btnSaveNote').addEventListener('click', () => {
            const title = document.getElementById('noteTitle').value.trim();
            const content = document.getElementById('noteContent').value.trim();
            
            if (!title) {
                this.showToast('Título é obrigatório', 'error');
                return;
            }
            
            if (!content) {
                this.showToast('Conteúdo é obrigatório', 'error');
                return;
            }
            
            if (isEdit) {
                DataManager.updateNote(noteId, { title, content, tags });
                this.showToast('Anotação atualizada', 'success');
            } else {
                DataManager.createNote(this.state.selectedTopicId, title, content, tags);
                this.showToast('Anotação criada', 'success');
            }
            
            this.closeModal();
            this.renderNotes();
        });
    },
    
    /**
     * Abre modal
     */
    openModal() {
        this.elements.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    },
    
    /**
     * Fecha modal
     */
    closeModal() {
        this.elements.modal.classList.remove('active');
        document.body.style.overflow = '';
    },
    
    // ========================================
    // BUSCA
    // ========================================
    
    /**
     * Handle de busca
     */
    handleSearch() {
        const query = this.elements.searchInput.value.trim();
        
        // Mostra/esconde botão de limpar
        this.elements.btnClearSearch.style.display = query ? 'block' : 'none';
        
        if (!query) {
            this.clearSearch();
            return;
        }
        
        this.state.isSearchActive = true;
        
        const results = Search.search(query, {
            categoryId: this.elements.filterCategory.value,
            topicId: this.elements.filterTopic.value
        });
        
        // Renderiza resultados
        this.renderCategories(results.categories);
        this.renderTopics(results.topics);
        this.renderNotes(results.notes);
        
        if (!results.hasResults) {
            this.showToast('Nenhum resultado encontrado', 'info');
        }
    },
    
    /**
     * Handle de mudança de filtros
     */
    handleFilterChange() {
        const query = this.elements.searchInput.value.trim();
        
        if (query || this.elements.filterCategory.value || this.elements.filterTopic.value) {
            this.handleSearch();
        }
    },
    
    /**
     * Limpa busca
     */
    clearSearch() {
        this.elements.searchInput.value = '';
        this.elements.btnClearSearch.style.display = 'none';
        this.elements.filterCategory.value = '';
        this.elements.filterTopic.value = '';
        
        this.state.isSearchActive = false;
        Search.clear();
        
        this.render();
    },
    
    /**
     * Atualiza selects de filtro
     */
    updateFilterSelects() {
        // Categorias
        const categories = DataManager.getCategories();
        this.elements.filterCategory.innerHTML = `
            <option value="">Todas as categorias</option>
            ${categories.map(cat => `
                <option value="${cat.id}">${escapeHtml(cat.name)}</option>
            `).join('')}
        `;
        
        // Tópicos
        const topics = DataManager.data.topics;
        this.elements.filterTopic.innerHTML = `
            <option value="">Todos os tópicos</option>
            ${topics.map(topic => {
                const category = DataManager.getCategoryById(topic.categoryId);
                return `
                    <option value="${topic.id}">
                        ${escapeHtml(category.name)} → ${escapeHtml(topic.name)}
                    </option>
                `;
            }).join('')}
        `;
    },
    
    // ========================================
    // EXPORTAR/IMPORTAR
    // ========================================
    
    /**
     * Exporta dados
     */
    exportData() {
        Storage.createBackup(DataManager.data);
        this.showToast('Dados exportados com sucesso', 'success');
    },
    
    /**
     * Faz download do backup em TXT
     */
    downloadBackupTxt() {
        if (!BackupManager) {
            this.showToast('BackupManager não inicializado', 'error');
            return;
        }
        
        try {
            BackupManager.downloadBackup(DataManager.data);
            this.showToast('Backup em TXT baixado com sucesso!', 'success');
        } catch (error) {
            console.error('Erro ao fazer download:', error);
            this.showToast('Erro ao fazer download do backup', 'error');
        }
    },
    
    /**
     * Importa dados
     */
    importData() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            try {
                const content = await readFileAsText(file);
                const data = Storage.import(content);
                
                if (data) {
                    if (confirmAction('⚠️ Importar dados irá SUBSTITUIR todos os dados atuais. Continuar?')) {
                        DataManager.data = data;
                        DataManager.save();
                        
                        this.state.selectedCategoryId = null;
                        this.state.selectedTopicId = null;
                        this.state.selectedNoteId = null;
                        
                        this.render();
                        this.showToast('Dados importados com sucesso', 'success');
                    }
                }
            } catch (error) {
                this.showToast('Erro ao importar arquivo', 'error');
            }
        };
        
        input.click();
    },
    
    /**
     * Mostra estatísticas
     */
    showStats() {
        const stats = DataManager.getStats();
        
        this.elements.modalTitle.innerHTML = `
            <i class="fas fa-chart-line"></i>
            Estatísticas
        `;
        
        this.elements.modalBody.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem;">
                <div style="background: var(--bg-secondary); padding: 1rem; border-radius: var(--radius-sm); text-align: center;">
                    <div style="font-size: 2rem; color: var(--neon-cyan); font-weight: bold;">
                        ${stats.totalCategories}
                    </div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Categorias</div>
                </div>
                
                <div style="background: var(--bg-secondary); padding: 1rem; border-radius: var(--radius-sm); text-align: center;">
                    <div style="font-size: 2rem; color: var(--neon-magenta); font-weight: bold;">
                        ${stats.totalTopics}
                    </div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Tópicos</div>
                </div>
                
                <div style="background: var(--bg-secondary); padding: 1rem; border-radius: var(--radius-sm); text-align: center;">
                    <div style="font-size: 2rem; color: var(--neon-purple); font-weight: bold;">
                        ${stats.totalNotes}
                    </div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Anotações</div>
                </div>
                
                <div style="background: var(--bg-secondary); padding: 1rem; border-radius: var(--radius-sm); text-align: center;">
                    <div style="font-size: 2rem; color: var(--neon-orange); font-weight: bold;">
                        ${stats.totalFavorites}
                    </div>
                    <div style="color: var(--text-secondary); font-size: 0.9rem;">Favoritas</div>
                </div>
            </div>
            
            <div style="margin-top: 1.5rem; padding: 1rem; background: var(--bg-secondary); border-radius: var(--radius-sm);">
                <h4 style="margin-bottom: 0.5rem; color: var(--text-primary);">Armazenamento</h4>
                <p style="color: var(--text-secondary); font-size: 0.9rem;">
                    Usando ${stats.storageInfo.sizeMB} MB de ~5 MB (${stats.storageInfo.percentUsed}%)
                </p>
                <div style="background: var(--bg-primary); height: 8px; border-radius: 4px; margin-top: 0.5rem; overflow: hidden;">
                    <div style="height: 100%; background: var(--gradient-primary); width: ${stats.storageInfo.percentUsed}%; transition: width 0.3s ease;"></div>
                </div>
            </div>
            
            <div style="margin-top: 1.5rem; padding: 1rem; background: var(--bg-secondary); border-radius: var(--radius-sm);">
                <h4 style="margin-bottom: 0.5rem; color: var(--text-primary);">Tags Populares</h4>
                <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                    ${DataManager.getAllTags().slice(0, 10).map(tag => `
                        <span class="tag">#${escapeHtml(tag)}</span>
                    `).join('') || '<span style="color: var(--text-muted); font-size: 0.9rem;">Nenhuma tag ainda</span>'}
                </div>
            </div>
        `;
        
        this.elements.modalFooter.innerHTML = `
            <button class="btn-secondary" id="btnCloseStatsModal">Fechar</button>
        `;
        
        this.openModal();
        
        document.getElementById('btnCloseStatsModal').addEventListener('click', () => {
            this.closeModal();
        });
    },
    
    // ========================================
    // TOAST NOTIFICATIONS
    // ========================================
    
    /**
     * Mostra toast
     * @param {string} message - Mensagem
     * @param {string} type - Tipo (success, error, info, warning)
     * @param {number} duration - Duração em ms
     */
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            info: 'fa-info-circle',
            warning: 'fa-exclamation-triangle'
        };
        
        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas ${icons[type]}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-message">${escapeHtml(message)}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        this.elements.toastContainer.appendChild(toast);
        
        // Remove ao clicar no X
        toast.querySelector('.toast-close').addEventListener('click', () => {
            this.removeToast(toast);
        });
        
        // Remove automaticamente
        setTimeout(() => {
            this.removeToast(toast);
        }, duration);
    },
    
    /**
     * Remove toast com animação
     */
    removeToast(toast) {
        toast.style.animation = 'fadeOut 0.3s ease';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }
};

// Torna disponível globalmente
window.UI = UI;