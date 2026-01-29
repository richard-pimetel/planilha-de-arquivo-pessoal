/* ========================================
   BACKUP MANAGER - Backup Automático
======================================== */

const BackupManager = {
    // Configuração
    BACKUP_STORAGE_KEY: 'knowledgeOrganizerBackup',
    BACKUP_FORMAT_VERSION: '1.0.0',
    
    /**
     * Inicializa o gerenciador de backup
     */
    init() {
        console.log('📦 BackupManager inicializado');
    },
    
    /**
     * Gera backup em formato texto legível
     * @param {Object} data - Dados completos (categories, topics, notes)
     * @returns {string} Conteúdo formatado do backup
     */
    generateBackupText(data) {
        let backup = '';
        
        // Header
        backup += '╔════════════════════════════════════════════════════════════╗\n';
        backup += '║         BACKUP - KNOWLEDGE ORGANIZER                       ║\n';
        backup += '║                                                            ║\n';
        backup += `║ Data: ${new Date().toLocaleString('pt-BR')}                    ║\n`;
        backup += `║ Formato: ${this.BACKUP_FORMAT_VERSION}                                        ║\n`;
        backup += '║                                                            ║\n';
        backup += '║ Este arquivo contém TODOS os seus dados de:                ║\n';
        backup += '║ • Categorias                                               ║\n';
        backup += '║ • Tópicos                                                  ║\n';
        backup += '║ • Anotações                                                ║\n';
        backup += '║                                                            ║\n';
        backup += '║ Use este arquivo para restaurar dados em outra máquina.    ║\n';
        backup += '╚════════════════════════════════════════════════════════════╝\n\n';
        
        // Informações gerais
        backup += '═══════════════════════════════════════════════════════════\n';
        backup += '📊 RESUMO DO BACKUP\n';
        backup += '═══════════════════════════════════════════════════════════\n\n';
        backup += `Total de Categorias: ${data.categories.length}\n`;
        backup += `Total de Tópicos: ${data.topics.length}\n`;
        backup += `Total de Anotações: ${data.notes.length}\n`;
        backup += `Última Atualização: ${new Date().toLocaleString('pt-BR')}\n\n`;
        
        // Categorias
        if (data.categories.length > 0) {
            backup += '═══════════════════════════════════════════════════════════\n';
            backup += '📁 CATEGORIAS\n';
            backup += '═══════════════════════════════════════════════════════════\n\n';
            
            data.categories.forEach((cat, index) => {
                backup += `${index + 1}. ${cat.name}\n`;
                backup += `   ID: ${cat.id}\n`;
                backup += `   Ícone: ${cat.icon}\n`;
                backup += `   Cor: ${cat.color}\n`;
                backup += `   Criada em: ${this.formatDate(cat.createdAt)}\n`;
                backup += `   Atualizada em: ${this.formatDate(cat.updatedAt)}\n`;
                
                // Tópicos desta categoria
                const topicsDaCat = data.topics.filter(t => t.categoryId === cat.id);
                if (topicsDaCat.length > 0) {
                    backup += `   Tópicos: ${topicsDaCat.length}\n`;
                }
                backup += '\n';
            });
        }
        
        // Tópicos
        if (data.topics.length > 0) {
            backup += '\n═══════════════════════════════════════════════════════════\n';
            backup += '📚 TÓPICOS\n';
            backup += '═══════════════════════════════════════════════════════════\n\n';
            
            data.topics.forEach((topic, index) => {
                const category = data.categories.find(c => c.id === topic.categoryId);
                const catName = category ? category.name : 'Categoria Desconhecida';
                
                backup += `${index + 1}. [${catName}] ${topic.name}\n`;
                backup += `   ID: ${topic.id}\n`;
                backup += `   ID da Categoria: ${topic.categoryId}\n`;
                
                if (topic.description) {
                    backup += `   Descrição: ${topic.description}\n`;
                }
                
                backup += `   Criado em: ${this.formatDate(topic.createdAt)}\n`;
                backup += `   Atualizado em: ${this.formatDate(topic.updatedAt)}\n`;
                
                // Anotações deste tópico
                const notasDoTopico = data.notes.filter(n => n.topicId === topic.id);
                if (notasDoTopico.length > 0) {
                    backup += `   Anotações: ${notasDoTopico.length}\n`;
                }
                backup += '\n';
            });
        }
        
        // Anotações
        if (data.notes.length > 0) {
            backup += '\n═══════════════════════════════════════════════════════════\n';
            backup += '📝 ANOTAÇÕES\n';
            backup += '═══════════════════════════════════════════════════════════\n\n';
            
            data.notes.forEach((note, index) => {
                const topic = data.topics.find(t => t.id === note.topicId);
                const topicName = topic ? topic.name : 'Tópico Desconhecido';
                
                backup += `${index + 1}. ${note.title}\n`;
                backup += `   ─────────────────────────────────\n`;
                backup += `   ID: ${note.id}\n`;
                backup += `   Tópico: ${topicName}\n`;
                backup += `   ID do Tópico: ${note.topicId}\n`;
                
                if (note.tags && note.tags.length > 0) {
                    backup += `   Tags: ${note.tags.join(', ')}\n`;
                }
                
                backup += `   Favorita: ${note.isFavorite ? 'Sim ⭐' : 'Não'}\n`;
                backup += `   Revisões: ${note.reviewCount || 0}\n`;
                backup += `   Criada em: ${this.formatDate(note.createdAt)}\n`;
                backup += `   Atualizada em: ${this.formatDate(note.updatedAt)}\n`;
                
                backup += `\n   CONTEÚDO:\n`;
                backup += `   ─────────────────────────────────\n`;
                
                // Formata o conteúdo com indentação
                const linhas = note.content.split('\n');
                linhas.forEach(linha => {
                    backup += `   ${linha}\n`;
                });
                
                backup += '\n';
            });
        }
        
        // Footer
        backup += '\n═══════════════════════════════════════════════════════════\n';
        backup += '📌 FIM DO BACKUP\n';
        backup += '═══════════════════════════════════════════════════════════\n';
        backup += `Gerado em: ${new Date().toLocaleString('pt-BR')}\n`;
        backup += `Versão do Backup: ${this.BACKUP_FORMAT_VERSION}\n\n`;
        backup += 'Para usar este backup em outra máquina:\n';
        backup += '1. Acesse o site em outra máquina\n';
        backup += '2. Clique em "Importar Dados"\n';
        backup += '3. Selecione este arquivo\n';
        backup += '4. Todos os dados serão restaurados!\n';
        
        return backup;
    },
    
    /**
     * Formata data para formato legível
     * @param {string} isoDate - Data em formato ISO
     * @returns {string} Data formatada
     */
    formatDate(isoDate) {
        try {
            return new Date(isoDate).toLocaleString('pt-BR');
        } catch (e) {
            return isoDate;
        }
    },
    
    /**
     * Faz backup automático (chamado após criar/atualizar)
     * @param {Object} data - Dados completos
     * @returns {boolean} Sucesso
     */
    autoBackup(data) {
        try {
            const backupText = this.generateBackupText(data);
            
            // Salva no localStorage um backup recente
            const backup = {
                timestamp: new Date().toISOString(),
                data: data,
                textContent: backupText
            };
            
            localStorage.setItem(this.BACKUP_STORAGE_KEY, JSON.stringify(backup));
            
            console.log('✅ Backup automático realizado');
            return true;
            
        } catch (error) {
            console.error('❌ Erro ao fazer backup:', error);
            return false;
        }
    },
    
    /**
     * Obtém o último backup
     * @returns {Object|null} Backup ou null
     */
    getLastBackup() {
        try {
            const backupJson = localStorage.getItem(this.BACKUP_STORAGE_KEY);
            if (!backupJson) return null;
            
            return JSON.parse(backupJson);
        } catch (error) {
            console.error('❌ Erro ao recuperar backup:', error);
            return null;
        }
    },
    
    /**
     * Faz download do backup como arquivo .txt
     * @param {Object} data - Dados completos
     * @param {string} filename - Nome do arquivo (opcional)
     */
    downloadBackup(data, filename = null) {
        try {
            const backupText = this.generateBackupText(data);
            
            // Cria nome do arquivo
            if (!filename) {
                const now = new Date();
                const dataStr = now.toISOString().split('T')[0];
                const horaStr = now.toTimeString().slice(0, 5).replace(':', '-');
                filename = `backup_conhecimento_${dataStr}_${horaStr}.txt`;
            }
            
            // Cria blob
            const blob = new Blob([backupText], { type: 'text/plain;charset=utf-8' });
            
            // Cria URL
            const url = URL.createObjectURL(blob);
            
            // Cria link e faz download
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            // Libera URL
            URL.revokeObjectURL(url);
            
            console.log('✅ Backup baixado:', filename);
            return true;
            
        } catch (error) {
            console.error('❌ Erro ao fazer download:', error);
            alert('Erro ao fazer download do backup');
            return false;
        }
    },
    
    /**
     * Cria backup em JSON (para exportação)
     * @param {Object} data - Dados completos
     * @param {string} filename - Nome do arquivo (opcional)
     */
    downloadBackupJSON(data, filename = null) {
        try {
            if (!filename) {
                const now = new Date();
                const dataStr = now.toISOString().split('T')[0];
                const horaStr = now.toTimeString().slice(0, 5).replace(':', '-');
                filename = `backup_conhecimento_${dataStr}_${horaStr}.json`;
            }
            
            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            
            const link = document.createElement('a');
            link.href = url;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);
            
            console.log('✅ Backup JSON baixado:', filename);
            return true;
            
        } catch (error) {
            console.error('❌ Erro ao fazer download JSON:', error);
            alert('Erro ao fazer download do backup JSON');
            return false;
        }
    },
    
    /**
     * Cria um relatório completo de backup
     * @param {Object} data - Dados completos
     * @returns {Object} Relatório
     */
    generateBackupReport(data) {
        return {
            timestamp: new Date().toISOString(),
            stats: {
                totalCategories: data.categories.length,
                totalTopics: data.topics.length,
                totalNotes: data.notes.length,
                dataSize: new Blob([JSON.stringify(data)]).size,
            },
            categories: data.categories.map(c => ({
                id: c.id,
                name: c.name,
                topicsCount: data.topics.filter(t => t.categoryId === c.id).length
            })),
            lastUpdated: new Date().toISOString()
        };
    }
};

// Torna disponível globalmente
window.BackupManager = BackupManager;
