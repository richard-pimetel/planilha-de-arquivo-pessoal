/* ========================================
   STORAGE - LocalStorage Manager
======================================== */

const Storage = {
    // Chave principal do LocalStorage
    STORAGE_KEY: 'knowledgeOrganizerData',
    
    /**
     * Retorna estrutura vazia inicial
     * @returns {Object} Estrutura de dados vazia
     */
    getEmptyStructure() {
        return {
            app: {
                version: '1.0.0',
                lastUpdate: new Date().toISOString(),
                settings: {
                    theme: 'dark',
                    language: 'pt-BR'
                }
            },
            categories: [],
            topics: [],
            notes: []
        };
    },
    
    /**
     * Carrega todos os dados do LocalStorage
     * @returns {Object} Dados carregados ou estrutura vazia
     */
    load() {
        try {
            const jsonString = localStorage.getItem(this.STORAGE_KEY);
            
            // Se não existe dados, retorna estrutura vazia
            if (!jsonString) {
                console.log('📦 Primeira execução - criando estrutura vazia');
                return this.getEmptyStructure();
            }
            
            const data = JSON.parse(jsonString);
            
            // Validação básica da estrutura
            if (!this.validateStructure(data)) {
                console.warn('⚠️ Dados corrompidos - resetando...');
                return this.getEmptyStructure();
            }
            
            console.log('✅ Dados carregados com sucesso:', {
                categories: data.categories.length,
                topics: data.topics.length,
                notes: data.notes.length
            });
            
            return data;
            
        } catch (error) {
            console.error('❌ Erro ao carregar dados:', error);
            return this.getEmptyStructure();
        }
    },
    
    /**
     * Salva todos os dados no LocalStorage
     * @param {Object} data - Dados a salvar
     * @returns {boolean} Sucesso ou falha
     */
    save(data) {
        try {
            // Atualiza timestamp
            data.app.lastUpdate = new Date().toISOString();
            
            const jsonString = JSON.stringify(data);
            
            // Verifica tamanho aproximado (LocalStorage tem limite de ~5-10MB)
            const sizeInMB = new Blob([jsonString]).size / (1024 * 1024);
            
            if (sizeInMB > 5) {
                console.warn(`⚠️ Dados grandes: ${sizeInMB.toFixed(2)}MB`);
            }
            
            localStorage.setItem(this.STORAGE_KEY, jsonString);
            
            console.log('💾 Dados salvos com sucesso:', {
                size: `${sizeInMB.toFixed(2)}MB`,
                categories: data.categories.length,
                topics: data.topics.length,
                notes: data.notes.length
            });
            
            return true;
            
        } catch (error) {
            console.error('❌ Erro ao salvar dados:', error);
            
            // Se exceder quota
            if (error.name === 'QuotaExceededError') {
                alert('⚠️ Armazenamento cheio! Exporte seus dados e limpe anotações antigas.');
            }
            
            return false;
        }
    },
    
    /**
     * Valida estrutura de dados
     * @param {Object} data - Dados a validar
     * @returns {boolean} True se válido
     */
    validateStructure(data) {
        return (
            data &&
            typeof data === 'object' &&
            data.app &&
            Array.isArray(data.categories) &&
            Array.isArray(data.topics) &&
            Array.isArray(data.notes)
        );
    },
    
    /**
     * Limpa todos os dados (CUIDADO!)
     * @returns {boolean} Sucesso
     */
    clear() {
        try {
            if (confirmAction('⚠️ Tem certeza que deseja apagar TODOS os dados? Esta ação não pode ser desfeita!')) {
                localStorage.removeItem(this.STORAGE_KEY);
                console.log('🗑️ Dados apagados');
                return true;
            }
            return false;
        } catch (error) {
            console.error('❌ Erro ao limpar dados:', error);
            return false;
        }
    },
    
    /**
     * Exporta dados como JSON
     * @param {Object} data - Dados a exportar
     * @returns {string} JSON formatado
     */
    export(data) {
        return JSON.stringify(data, null, 2);
    },
    
    /**
     * Importa dados de JSON
     * @param {string} jsonString - JSON a importar
     * @returns {Object|null} Dados importados ou null se inválido
     */
    import(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            
            if (!this.validateStructure(data)) {
                throw new Error('Estrutura de dados inválida');
            }
            
            return data;
            
        } catch (error) {
            console.error('❌ Erro ao importar dados:', error);
            alert('❌ Arquivo inválido! Verifique se é um backup do Knowledge Organizer.');
            return null;
        }
    },
    
    /**
     * Cria backup automático
     * @param {Object} data - Dados a fazer backup
     */
    createBackup(data) {
        const jsonString = this.export(data);
        const date = new Date().toISOString().split('T')[0];
        const filename = `knowledge-organizer-backup-${date}.json`;
        downloadFile(jsonString, filename, 'application/json');
    },
    
    /**
     * Retorna informações sobre o armazenamento
     * @returns {Object} Informações de uso
     */
    getStorageInfo() {
        try {
            const jsonString = localStorage.getItem(this.STORAGE_KEY) || '{}';
            const sizeInBytes = new Blob([jsonString]).size;
            const sizeInKB = sizeInBytes / 1024;
            const sizeInMB = sizeInKB / 1024;
            
            return {
                sizeBytes: sizeInBytes,
                sizeKB: sizeInKB.toFixed(2),
                sizeMB: sizeInMB.toFixed(2),
                percentUsed: ((sizeInMB / 5) * 100).toFixed(1) // Assumindo 5MB de limite
            };
            
        } catch (error) {
            console.error('❌ Erro ao obter info de storage:', error);
            return null;
        }
    }
};

// Torna disponível globalmente
window.Storage = Storage;