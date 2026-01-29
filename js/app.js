/* ========================================
   APP - Inicialização da Aplicação
======================================== */

const App = {
    /**
     * Inicializa a aplicação
     */
    init() {
        console.log('🚀 Iniciando Knowledge Organizer...');
        
        try {
            // 1. Inicializa gerenciador de dados
            DataManager.init();
            
            // 2. Inicializa UI
            UI.init();
            
            // 3. Mostra boas-vindas se for primeira vez
            this.checkFirstRun();
            
            console.log('✅ Aplicação iniciada com sucesso!');
            
        } catch (error) {
            console.error('❌ Erro ao iniciar aplicação:', error);
            alert('Erro ao iniciar aplicação. Verifique o console para mais detalhes.');
        }
    },
    
    /**
     * Verifica se é a primeira execução
     */
    checkFirstRun() {
        const stats = DataManager.getStats();
        
        // Se não tem nenhum dado, mostra tutorial
        if (stats.totalCategories === 0) {
            this.showWelcome();
        }
    },
    
    /**
     * Mostra mensagem de boas-vindas
     */
    showWelcome() {
        UI.elements.modalTitle.innerHTML = `
            <i class="fas fa-rocket"></i>
            Bem-vindo ao Knowledge Organizer!
        `;
        
        UI.elements.modalBody.innerHTML = `
            <div style="text-align: center; padding: 1rem;">
                <div style="font-size: 3rem; margin-bottom: 1rem;">
                    <i class="fas fa-brain" style="background: var(--gradient-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent;"></i>
                </div>
                
                <h3 style="margin-bottom: 1rem; color: var(--text-primary);">
                    Organize seu conhecimento de forma inteligente!
                </h3>
                
                <p style="color: var(--text-secondary); line-height: 1.6; margin-bottom: 1.5rem;">
                    Este é seu espaço pessoal para organizar estudos, criar anotações e construir sua base de conhecimento.
                </p>
                
                <div style="background: var(--bg-secondary); padding: 1.5rem; border-radius: var(--radius-md); text-align: left;">
                    <h4 style="margin-bottom: 1rem; color: var(--neon-cyan);">
                        <i class="fas fa-lightbulb"></i>
                        Como começar:
                    </h4>
                    
                    <ol style="color: var(--text-secondary); line-height: 2; padding-left: 1.5rem;">
                        <li>Crie uma <strong style="color: var(--neon-cyan);">Categoria</strong> (ex: Front-end, Back-end)</li>
                        <li>Adicione <strong style="color: var(--neon-magenta);">Tópicos</strong> dentro da categoria</li>
                        <li>Crie suas <strong style="color: var(--neon-purple);">Anotações</strong> em cada tópico</li>
                        <li>Use a busca e filtros para encontrar rapidamente</li>
                    </ol>
                </div>
                
                <div style="margin-top: 1.5rem; padding: 1rem; background: rgba(0, 255, 255, 0.1); border: 1px solid var(--neon-cyan); border-radius: var(--radius-sm);">
                    <i class="fas fa-info-circle" style="color: var(--neon-cyan);"></i>
                    <span style="color: var(--text-secondary); font-size: 0.9rem; margin-left: 0.5rem;">
                        Todos os dados são salvos localmente no seu navegador
                    </span>
                </div>
            </div>
        `;
        
        UI.elements.modalFooter.innerHTML = `
            <button class="btn-primary" id="btnStartUsing" style="width: 100%;">
                <i class="fas fa-play"></i>
                Começar a Usar
            </button>
        `;
        
        UI.openModal();
        
        document.getElementById('btnStartUsing').addEventListener('click', () => {
            UI.closeModal();
            
            // Mostra modal de criar primeira categoria
            setTimeout(() => {
                UI.showCategoryModal();
            }, 500);
        });
    }
};

// Inicializa quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}

// Torna disponível globalmente
window.App = App;