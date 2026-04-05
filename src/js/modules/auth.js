/**
 * Literosfera - Gerenciador de Autenticação
 * 
 * Gerencia login, logout e sessão do usuário.
 */

class AuthManager {
  constructor(storageKey) {
    this.storageKey = storageKey;
    this.currentUser = null;
  }

  /**
   * Inicializa o gerenciador de autenticação
   * Carrega usuário da sessão se existir
   */
  init() {
    const storedUser = localStorage.getItem(this.storageKey);
    if (storedUser) {
      try {
        this.currentUser = JSON.parse(storedUser);
      } catch (e) {
        console.error('Erro ao carregar usuário da sessão:', e);
        localStorage.removeItem(this.storageKey);
      }
    }
    return this.currentUser;
  }

  /**
   * Realiza login do usuário
   * @param {string} username - Nome do usuário
   * @param {string} role - Papel do usuário (student ou admin)
   * @param {Array} users - Lista de usuários existentes
   * @returns {Object} Usuário autenticado
   */
  async login(username, role, users = []) {
    if (!username || !username.trim()) {
      throw new Error('Por favor, digite seu nome.');
    }

    const trimmedUsername = username.trim();

    // Busca usuário existente ou cria novo
    let user = users.find(u => u.name === trimmedUsername && u.role === role);
    
    if (!user) {
      user = {
        id: this.generateUniqueId(),
        name: trimmedUsername,
        role: role,
        createdAt: new Date().toISOString()
      };
    }

    this.currentUser = user;
    this.saveToStorage();
    return user;
  }

  /**
   * Realiza logout do usuário
   */
  logout() {
    this.currentUser = null;
    localStorage.removeItem(this.storageKey);
  }

  /**
   * Verifica se usuário está autenticado
   * @returns {boolean} True se autenticado
   */
  isAuthenticated() {
    return this.currentUser !== null;
  }

  /**
   * Verifica se usuário é admin
   * @returns {boolean} True se for admin
   */
  isAdmin() {
    return this.currentUser && this.currentUser.role === 'admin';
  }

  /**
   * Obtém usuário atual
   * @returns {Object|null} Usuário atual
   */
  getCurrentUser() {
    return this.currentUser;
  }

  /**
   * Salva usuário no localStorage
   */
  saveToStorage() {
    if (this.currentUser) {
      localStorage.setItem(this.storageKey, JSON.stringify(this.currentUser));
    }
  }

  /**
   * Gera ID único para usuário
   * @returns {string} ID único
   */
  generateUniqueId() {
    return '_' + Math.random().toString(36).substr(2, 9);
  }
}

// Export para uso em módulos ES6
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AuthManager;
}
