/**
 * Literosfera - Gerenciador de Comentários
 * 
 * Gerencia operações de comentários dos usuários nos livros.
 */

class CommentManager {
  constructor(apiService) {
    this.apiService = apiService;
    this.comments = [];
  }

  /**
   * Carrega comentários da API
   */
  async loadComments() {
    try {
      const data = await this.apiService.fetchData();
      this.comments = data.comments || [];
      return this.comments;
    } catch (error) {
      console.error('Erro ao carregar comentários:', error);
      throw error;
    }
  }

  /**
   * Obtém todos os comentários
   * @returns {Array} Lista de comentários
   */
  getComments() {
    return this.comments;
  }

  /**
   * Obtém comentários de um livro específico
   * @param {string} bookId - ID do livro
   * @returns {Array} Comentários do livro
   */
  getCommentsByBook(bookId) {
    return this.comments.filter(c => c.bookId === bookId);
  }

  /**
   * Obtém comentários de um usuário específico
   * @param {string} userId - ID do usuário
   * @returns {Array} Comentários do usuário
   */
  getCommentsByUser(userId) {
    return this.comments.filter(c => c.userId === userId);
  }

  /**
   * Adiciona novo comentário
   * @param {string} bookId - ID do livro
   * @param {string} userId - ID do usuário
   * @param {string} userName - Nome do usuário
   * @param {string} text - Texto do comentário
   * @returns {Object} Comentário criado
   */
  async addComment(bookId, userId, userName, text) {
    if (!text || !text.trim()) {
      throw new Error('Comentário não pode ser vazio.');
    }

    const newComment = {
      id: this.generateUniqueId(),
      bookId: bookId,
      userId: userId,
      userName: userName.trim(),
      text: text.trim(),
      createdAt: new Date().toISOString()
    };

    this.comments.push(newComment);
    await this.persist();
    return newComment;
  }

  /**
   * Atualiza comentário existente
   * @param {string} commentId - ID do comentário
   * @param {string} newText - Novo texto do comentário
   * @returns {boolean} True se atualizado
   */
  async updateComment(commentId, newText) {
    const commentIndex = this.comments.findIndex(c => c.id === commentId);
    if (commentIndex === -1) {
      throw new Error('Comentário não encontrado.');
    }

    this.comments[commentIndex] = {
      ...this.comments[commentIndex],
      text: newText.trim(),
      updatedAt: new Date().toISOString()
    };

    await this.persist();
    return true;
  }

  /**
   * Exclui comentário
   * @param {string} commentId - ID do comentário
   * @returns {boolean} True se excluído
   */
  async deleteComment(commentId) {
    const commentIndex = this.comments.findIndex(c => c.id === commentId);
    if (commentIndex === -1) {
      throw new Error('Comentário não encontrado.');
    }

    this.comments.splice(commentIndex, 1);
    await this.persist();
    return true;
  }

  /**
   * Conta comentários de um usuário
   * @param {string} userId - ID do usuário
   * @returns {number} Quantidade de comentários
   */
  countCommentsByUser(userId) {
    return this.comments.filter(c => c.userId === userId).length;
  }

  /**
   * Obtém estatísticas de participação de todos os usuários
   * @returns {Array} Lista de estatísticas por usuário
   */
  getParticipationStats() {
    const stats = {};
    
    this.comments.forEach(comment => {
      if (!stats[comment.userId]) {
        stats[comment.userId] = {
          userId: comment.userId,
          userName: comment.userName,
          count: 0
        };
      }
      stats[comment.userId].count++;
    });

    return Object.values(stats).sort((a, b) => b.count - a.count);
  }

  /**
   * Persiste dados na API
   */
  async persist() {
    await this.apiService.updateData({ comments: this.comments });
  }

  /**
   * Gera ID único
   * @returns {string} ID único
   */
  generateUniqueId() {
    return '_' + Math.random().toString(36).substr(2, 9);
  }
}

// Export para uso em módulos ES6
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CommentManager;
}
