/**
 * Literosfera - Gerenciador de Livros
 * 
 * Gerencia operações CRUD de livros e tópicos de discussão.
 */

class BookManager {
  constructor(apiService) {
    this.apiService = apiService;
    this.books = [];
  }

  /**
   * Carrega livros da API
   */
  async loadBooks() {
    try {
      const data = await this.apiService.fetchData();
      this.books = data.books || [];
      return this.books;
    } catch (error) {
      console.error('Erro ao carregar livros:', error);
      throw error;
    }
  }

  /**
   * Obtém todos os livros
   * @returns {Array} Lista de livros
   */
  getBooks() {
    return this.books;
  }

  /**
   * Obtém livro por ID
   * @param {string} bookId - ID do livro
   * @returns {Object|null} Livro encontrado
   */
  getBookById(bookId) {
    return this.books.find(b => b.id === bookId) || null;
  }

  /**
   * Adiciona novo livro
   * @param {Object} bookData - Dados do livro
   * @returns {Object} Livro criado
   */
  async addBook(bookData) {
    const newBook = {
      id: this.generateUniqueId(),
      title: bookData.title.trim(),
      author: bookData.author.trim(),
      description: bookData.description.trim(),
      coverImage: bookData.coverImage || '',
      topics: [],
      createdAt: new Date().toISOString()
    };

    this.books.push(newBook);
    await this.persist();
    return newBook;
  }

  /**
   * Atualiza livro existente
   * @param {string} bookId - ID do livro
   * @param {Object} bookData - Novos dados do livro
   * @returns {boolean} True se atualizado
   */
  async updateBook(bookId, bookData) {
    const bookIndex = this.books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) {
      throw new Error('Livro não encontrado.');
    }

    this.books[bookIndex] = {
      ...this.books[bookIndex],
      title: bookData.title?.trim() || this.books[bookIndex].title,
      author: bookData.author?.trim() || this.books[bookIndex].author,
      description: bookData.description?.trim() || this.books[bookIndex].description,
      coverImage: bookData.coverImage !== undefined ? bookData.coverImage : this.books[bookIndex].coverImage,
      updatedAt: new Date().toISOString()
    };

    await this.persist();
    return true;
  }

  /**
   * Exclui livro
   * @param {string} bookId - ID do livro
   * @returns {boolean} True se excluído
   */
  async deleteBook(bookId) {
    const bookIndex = this.books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) {
      throw new Error('Livro não encontrado.');
    }

    this.books.splice(bookIndex, 1);
    await this.persist();
    return true;
  }

  /**
   * Adiciona tópico de discussão ao livro
   * @param {string} bookId - ID do livro
   * @param {string} topicText - Texto do tópico
   * @returns {Object} Tópico criado
   */
  async addTopic(bookId, topicText) {
    const book = this.getBookById(bookId);
    if (!book) {
      throw new Error('Livro não encontrado.');
    }

    if (!topicText || !topicText.trim()) {
      throw new Error('Tópico não pode ser vazio.');
    }

    const newTopic = {
      id: this.generateUniqueId(),
      text: topicText.trim(),
      createdAt: new Date().toISOString()
    };

    if (!book.topics) {
      book.topics = [];
    }
    book.topics.push(newTopic);
    await this.persist();
    return newTopic;
  }

  /**
   * Remove tópico de discussão
   * @param {string} bookId - ID do livro
   * @param {string} topicId - ID do tópico
   * @returns {boolean} True se removido
   */
  async removeTopic(bookId, topicId) {
    const book = this.getBookById(bookId);
    if (!book) {
      throw new Error('Livro não encontrado.');
    }

    if (!book.topics) {
      throw new Error('Nenhum tópico encontrado.');
    }

    const topicIndex = book.topics.findIndex(t => t.id === topicId);
    if (topicIndex === -1) {
      throw new Error('Tópico não encontrado.');
    }

    book.topics.splice(topicIndex, 1);
    await this.persist();
    return true;
  }

  /**
   * Persiste dados na API
   */
  async persist() {
    await this.apiService.updateData({ books: this.books });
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
  module.exports = BookManager;
}
