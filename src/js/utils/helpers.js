/**
 * Literosfera - Utilitários
 * 
 * Funções utilitárias para geração de IDs, formatação,
 * validações e outras operações comuns.
 */

const Utils = {
  /**
   * Gera um ID único para entidades da aplicação
   * @returns {string} ID único no formato _xxxxxxxxx
   */
  generateUniqueId() {
    return '_' + Math.random().toString(36).substr(2, 9);
  },

  /**
   * Valida se uma string não está vazia ou em branco
   * @param {string} str - String a ser validada
   * @returns {boolean} True se válida, false caso contrário
   */
  isValidString(str) {
    return typeof str === 'string' && str.trim().length > 0;
  },

  /**
   * Sanitiza uma string removendo tags HTML
   * @param {string} str - String a ser sanitizada
   * @returns {string} String sanitizada
   */
  sanitizeString(str) {
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  /**
   * Formata data para padrão brasileiro
   * @param {Date|string} date - Data a ser formatada
   * @returns {string} Data formatada (DD/MM/YYYY HH:mm)
   */
  formatDate(date) {
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Data inválida';
    
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  },

  /**
   * Trunca texto com reticências se exceder o tamanho máximo
   * @param {string} text - Texto a ser truncado
   * @param {number} maxLength - Tamanho máximo
   * @returns {string} Texto truncado
   */
  truncateText(text, maxLength = 100) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  },

  /**
   * Debounce para limitar a frequência de execução de funções
   * @param {Function} func - Função a ser executada
   * @param {number} wait - Tempo de espera em ms
   * @returns {Function} Função com debounce
   */
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  /**
   * Verifica se o usuário é admin
   * @param {Object} user - Objeto do usuário
   * @returns {boolean} True se for admin
   */
  isAdmin(user) {
    return user && user.role === 'admin';
  },

  /**
   * Exibe notificação toast na tela
   * @param {string} message - Mensagem a ser exibida
   * @param {string} type - Tipo da notificação (success, error, info, warning)
   */
  showToast(message, type = 'info') {
    // Remove toasts existentes
    const existingToast = document.querySelector('.toast-notification');
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast-notification fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg text-white font-medium z-50 transform transition-all duration-300 translate-x-full`;
    
    const colors = {
      success: 'bg-green-500',
      error: 'bg-red-500',
      info: 'bg-blue-500',
      warning: 'bg-yellow-500'
    };

    toast.classList.add(colors[type] || colors.info);
    toast.textContent = message;
    toast.style.display = 'flex';
    toast.style.alignItems = 'center';
    toast.style.gap = '0.5rem';

    document.body.appendChild(toast);

    // Animação de entrada
    requestAnimationFrame(() => {
      toast.classList.remove('translate-x-full');
    });

    // Remove após 3 segundos
    setTimeout(() => {
      toast.classList.add('translate-x-full');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};

// Export para uso em módulos ES6
if (typeof module !== 'undefined' && module.exports) {
  module.exports = Utils;
}
