/**
 * Literosfera - Controlador Principal da Aplicação
 * 
 * Orquestra todos os módulos e gerencia o fluxo da aplicação.
 */

class AppController {
  constructor() {
    this.apiService = null;
    this.authManager = null;
    this.bookManager = null;
    this.commentManager = null;
    this.uiManager = null;
    
    this.currentBookId = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa a aplicação
   */
  async init() {
    try {
      // Inicializa serviços
      this.apiService = new JsonBinService(
        AppConfig.JSONBIN.API_KEY,
        AppConfig.JSONBIN.BIN_ID
      );

      this.authManager = new AuthManager(AppConfig.STORAGE_KEYS.CURRENT_USER);
      this.uiManager = new UIManager();
      
      // Inicializa gerenciadores
      this.bookManager = new BookManager(this.apiService);
      this.commentManager = new CommentManager(this.apiService);

      // Carrega dados iniciais
      await this.loadData();

      // Restaura sessão do usuário
      const user = this.authManager.init();

      // Configura event listeners
      this.setupEventListeners();

      // Renderiza interface inicial
      this.renderApp();

      this.isInitialized = true;
      console.log('Literosfera inicializado com sucesso!');
    } catch (error) {
      console.error('Erro ao inicializar aplicação:', error);
      Utils.showToast('Erro ao carregar aplicação. Recarregue a página.', 'error');
    }
  }

  /**
   * Carrega dados da API
   */
  async loadData() {
    try {
      await Promise.all([
        this.bookManager.loadBooks(),
        this.commentManager.loadComments()
      ]);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      throw error;
    }
  }

  /**
   * Configura todos os event listeners
   */
  setupEventListeners() {
    // Login
    document.getElementById('login-btn')?.addEventListener('click', () => this.handleLogin());
    document.getElementById('logout-btn')?.addEventListener('click', () => this.handleLogout());
    
    // Toggle campo senha admin
    document.getElementById('role-select')?.addEventListener('change', () => this.toggleAdminPasswordField());
    
    // Enter no input de username faz login
    document.getElementById('username-input')?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleLogin();
    });
    
    // Enter no input de senha admin faz login
    document.getElementById('admin-password-input')?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleLogin();
    });

    // Adicionar livro
    document.getElementById('add-book-btn')?.addEventListener('click', () => this.showAddBookModal());
    document.getElementById('book-form')?.addEventListener('submit', (e) => this.handleSaveBook(e));

    // Comentários
    document.getElementById('submit-comment-btn')?.addEventListener('click', () => this.handleAddComment());

    // Tópicos
    document.getElementById('add-topic-btn')?.addEventListener('click', () => this.handleAddTopic());

    // Botões do painel admin
    document.getElementById('view-all-comments-btn')?.addEventListener('click', () => this.showAllComments());
    document.getElementById('manage-books-btn')?.addEventListener('click', () => this.showManageBooks());
    document.getElementById('manage-students-btn')?.addEventListener('click', () => this.showManageStudents());

    // Fechar modais ao clicar fora
    window.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal')) {
        this.uiManager.closeModal(e.target.id);
      }
    });

    // Enter no input de comentário
    document.getElementById('new-comment-input')?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleAddComment();
      }
    });
  }

  /**
   * Manipula login do usuário
   */
  async handleLogin() {
    const usernameInput = document.getElementById('username-input');
    const roleSelect = document.getElementById('role-select');
    const adminPasswordInput = document.getElementById('admin-password-input');

    const username = usernameInput?.value;
    const role = roleSelect?.value;
    const password = adminPasswordInput?.value;

    try {
      // Valida senha de admin se necessário
      if (role === 'admin') {
        if (password !== AppConfig.ADMIN_PASSWORD) {
          Utils.showToast('Senha do professor incorreta.', 'error');
          adminPasswordInput.value = '';
          return;
        }
      }

      // Realiza login
      const users = this.bookManager.constructor.name ? 
        (await this.apiService.fetchData()).users || [] : [];
      
      const user = await this.authManager.login(username, role, users);

      // Se criou novo usuário, salva na API
      if (!users.find(u => u.id === user.id)) {
        users.push(user);
        await this.apiService.updateData({ users });
      }

      Utils.showToast(`Bem-vindo, ${user.name}!`, 'success');
      this.renderApp();
    } catch (error) {
      Utils.showToast(error.message, 'error');
    }
  }

  /**
   * Manipula logout do usuário
   */
  handleLogout() {
    this.authManager.logout();
    Utils.showToast('Até logo!', 'info');
    location.reload();
  }

  /**
   * Toggle visibilidade do campo de senha admin
   */
  toggleAdminPasswordField() {
    const roleSelect = document.getElementById('role-select');
    const adminPasswordField = document.getElementById('admin-password-field');
    const adminPasswordInput = document.getElementById('admin-password-input');

    if (roleSelect?.value === 'admin') {
      adminPasswordField?.classList.remove('hidden');
    } else {
      adminPasswordField?.classList.add('hidden');
      if (adminPasswordInput) adminPasswordInput.value = '';
    }
  }

  /**
   * Renderiza a aplicação baseada no estado atual
   */
  renderApp() {
    const user = this.authManager.getCurrentUser();
    const loginSection = document.getElementById('login-section');
    const appSection = document.getElementById('app-section');
    const currentUserDisplay = document.getElementById('current-user-display');
    const logoutBtn = document.getElementById('logout-btn');

    if (user) {
      // Usuário logado
      loginSection?.classList.add('hidden');
      appSection?.classList.remove('hidden');
      
      if (currentUserDisplay) {
        currentUserDisplay.textContent = `Olá, ${user.name} (${user.role === 'admin' ? 'Professor' : 'Aluno'})`;
      }
      logoutBtn?.classList.remove('hidden');

      // Renderiza componentes
      this.renderBookList();
      this.renderParticipationCards();

      // Mostra/esconde elementos baseados no papel
      const isAdmin = user.role === 'admin';
      this.uiManager.toggleVisibility('add-book-btn', isAdmin);
      this.uiManager.toggleVisibility('my-participation-card', !isAdmin);
      this.uiManager.toggleVisibility('overall-participation-card', isAdmin);
      this.uiManager.toggleVisibility('admin-panel-card', isAdmin);
    } else {
      // Usuário não logado
      loginSection?.classList.remove('hidden');
      appSection?.classList.add('hidden');
      logoutBtn?.classList.add('hidden');
    }
  }

  /**
   * Renderiza lista de livros
   */
  renderBookList() {
    const bookListDiv = document.getElementById('book-list');
    const books = this.bookManager.getBooks();
    const user = this.authManager.getCurrentUser();

    if (!bookListDiv) return;

    if (books.length === 0) {
      bookListDiv.innerHTML = `
        <p class="text-gray-600 text-center col-span-full">
          Nenhum livro cadastrado ainda. O professor pode adicionar novos livros.
        </p>
      `;
      return;
    }

    bookListDiv.innerHTML = books.map(book => `
      <div class="card cursor-pointer hover:shadow-lg transition-shadow duration-200" data-book-id="${book.id}">
        <img src="${book.coverImage || AppConfig.DEFAULT_BOOK_COVER}" 
             alt="Capa do Livro" 
             class="w-24 h-36 object-cover rounded-md mx-auto mb-4">
        <h3 class="text-lg font-bold text-center mb-2">${Utils.sanitizeString(book.title)}</h3>
        <p class="text-sm text-gray-600 text-center">Autor: ${Utils.sanitizeString(book.author)}</p>
        <div class="flex flex-col items-center mt-4 space-y-2 md:flex-row md:space-x-2">
          <button class="btn btn-primary btn-sm view-book-btn w-full md:w-auto" data-book-id="${book.id}">
            Ver Detalhes
          </button>
          ${user?.role === 'admin' ? `
            <button class="btn btn-secondary btn-sm manage-topics-btn w-full md:w-auto" data-book-id="${book.id}">
              Tópicos
            </button>
            <button class="btn btn-danger btn-sm delete-book-btn w-full md:w-auto" data-book-id="${book.id}">
              Excluir
            </button>
          ` : ''}
        </div>
      </div>
    `).join('');

    // Adiciona event listeners
    bookListDiv.querySelectorAll('.view-book-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.displayBookDetails(e.target.dataset.bookId);
      });
    });

    bookListDiv.querySelectorAll('.manage-topics-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.showDiscussionTopics(e.target.dataset.bookId);
      });
    });

    bookListDiv.querySelectorAll('.delete-book-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const confirmed = await this.uiManager.showConfirmation('Tem certeza que deseja excluir este livro?');
        if (confirmed) {
          try {
            await this.bookManager.deleteBook(e.target.dataset.bookId);
            Utils.showToast('Livro excluído com sucesso!', 'success');
            this.renderBookList();
          } catch (error) {
            Utils.showToast(error.message, 'error');
          }
        }
      });
    });
  }

  /**
   * Renderiza cards de participação
   */
  renderParticipationCards() {
    const user = this.authManager.getCurrentUser();
    
    if (user?.role === 'student') {
      const count = this.commentManager.countCommentsByUser(user.id);
      this.uiManager.updateText('my-comment-count', count.toString());
    } else if (user?.role === 'admin') {
      const stats = this.commentManager.getParticipationStats();
      const listEl = document.getElementById('student-participation-list');
      
      if (listEl) {
        if (stats.length === 0) {
          listEl.innerHTML = '<p class="text-gray-600">Nenhum comentário registrado.</p>';
        } else {
          listEl.innerHTML = stats.map(stat => `
            <li class="flex justify-between items-center p-2 bg-gray-50 rounded">
              <span>${Utils.sanitizeString(stat.userName)}</span>
              <span class="font-bold text-blue-600">${stat.count} comentários</span>
            </li>
          `).join('');
        }
      }
    }
  }

  /**
   * Exibe detalhes do livro
   */
  displayBookDetails(bookId) {
    const book = this.bookManager.getBookById(bookId);
    if (!book) return;

    this.currentBookId = bookId;

    // Preenche modal
    document.getElementById('detail-book-cover').src = book.coverImage || AppConfig.DEFAULT_BOOK_COVER;
    document.getElementById('detail-book-title').textContent = book.title;
    document.getElementById('detail-book-author').textContent = `por ${book.author}`;
    document.getElementById('detail-book-description').textContent = book.description;

    // Renderiza tópicos
    this.renderDiscussionTopics(book);

    // Renderiza comentários
    this.renderComments(bookId);

    this.uiManager.showModal('book-detail-modal');
  }

  /**
   * Renderiza tópicos de discussão
   */
  renderDiscussionTopics(book) {
    const section = document.getElementById('discussion-topics-section');
    const user = this.authManager.getCurrentUser();

    if (!section) return;

    if (!book.topics || book.topics.length === 0) {
      section.innerHTML = '<p class="text-gray-600">Nenhum tópico de discussão disponível.</p>';
      return;
    }

    section.innerHTML = book.topics.map(topic => `
      <div class="flex justify-between items-center p-3 bg-gray-50 rounded">
        <span>${Utils.sanitizeString(topic.text)}</span>
        ${user?.role === 'admin' ? `
          <button class="text-red-500 hover:text-red-700 remove-topic-btn" data-topic-id="${topic.id}">
            &times;
          </button>
        ` : ''}
      </div>
    `).join('');

    // Event listeners para remover tópicos
    section.querySelectorAll('.remove-topic-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const confirmed = await this.uiManager.showConfirmation('Excluir este tópico?');
        if (confirmed) {
          try {
            await this.bookManager.removeTopic(book.id, e.target.dataset.topicId);
            this.displayBookDetails(book.id);
            Utils.showToast('Tópico removido!', 'success');
          } catch (error) {
            Utils.showToast(error.message, 'error');
          }
        }
      });
    });

    // Mostra seção de adicionar tópico apenas para admin
    const addSection = document.getElementById('add-topic-section');
    if (addSection) {
      addSection.classList.toggle('hidden', user?.role !== 'admin');
    }
  }

  /**
   * Renderiza comentários do livro
   */
  renderComments(bookId) {
    const section = document.getElementById('comments-section');
    const comments = this.commentManager.getCommentsByBook(bookId);

    if (!section) return;

    if (comments.length === 0) {
      section.innerHTML = '<p class="text-gray-600">Nenhum comentário ainda. Seja o primeiro a comentar!</p>';
      return;
    }

    section.innerHTML = comments.map(comment => `
      <div class="p-4 bg-gray-50 rounded-lg">
        <div class="flex justify-between items-start mb-2">
          <strong class="text-blue-700">${Utils.sanitizeString(comment.userName)}</strong>
          <span class="text-xs text-gray-500">${Utils.formatDate(comment.createdAt)}</span>
        </div>
        <p class="text-gray-800">${Utils.sanitizeString(comment.text)}</p>
      </div>
    `).join('');
  }

  /**
   * Manipula adição de comentário
   */
  async handleAddComment() {
    const input = document.getElementById('new-comment-input');
    const user = this.authManager.getCurrentUser();

    if (!input || !user || !this.currentBookId) return;

    const text = input.value.trim();
    if (!text) {
      Utils.showToast('Escreva um comentário antes de enviar.', 'warning');
      return;
    }

    try {
      await this.commentManager.addComment(
        this.currentBookId,
        user.id,
        user.name,
        text
      );

      input.value = '';
      Utils.showToast('Comentário adicionado!', 'success');
      
      // Atualiza visualização
      this.renderComments(this.currentBookId);
      this.renderParticipationCards();
    } catch (error) {
      Utils.showToast(error.message, 'error');
    }
  }

  /**
   * Mostra modal de adicionar/editar livro
   */
  showAddBookModal() {
    this.currentBookId = null;
    document.getElementById('book-modal-title').textContent = 'Adicionar Novo Livro';
    this.uiManager.clearForm('book-form');
    this.uiManager.showModal('add-edit-book-modal');
  }

  /**
   * Manipula salvamento de livro
   */
  async handleSaveBook(e) {
    e.preventDefault();

    const title = document.getElementById('book-title')?.value;
    const author = document.getElementById('book-author')?.value;
    const description = document.getElementById('book-description')?.value;
    const coverImage = document.getElementById('book-cover-image')?.value;

    if (!title || !author || !description) {
      Utils.showToast('Preencha todos os campos obrigatórios.', 'warning');
      return;
    }

    try {
      if (this.currentBookId) {
        await this.bookManager.updateBook(this.currentBookId, { title, author, description, coverImage });
        Utils.showToast('Livro atualizado!', 'success');
      } else {
        await this.bookManager.addBook({ title, author, description, coverImage });
        Utils.showToast('Livro adicionado!', 'success');
      }

      this.uiManager.closeModal('add-edit-book-modal');
      this.renderBookList();
    } catch (error) {
      Utils.showToast(error.message, 'error');
    }
  }

  /**
   * Mostra tópicos de discussão
   */
  showDiscussionTopics(bookId) {
    const book = this.bookManager.getBookById(bookId);
    if (!book) return;

    this.currentBookId = bookId;
    document.getElementById('discussion-book-title').textContent = book.title;
    
    this.renderDiscussionTopics(book);
    this.uiManager.showModal('discussion-topics-modal');
  }

  /**
   * Manipula adição de tópico
   */
  async handleAddTopic() {
    const input = document.getElementById('new-topic-input');
    if (!input || !this.currentBookId) return;

    const text = input.value.trim();
    if (!text) {
      Utils.showToast('Escreva um tópico antes de enviar.', 'warning');
      return;
    }

    try {
      await this.bookManager.addTopic(this.currentBookId, text);
      input.value = '';
      Utils.showToast('Tópico adicionado!', 'success');
      
      const book = this.bookManager.getBookById(this.currentBookId);
      this.renderDiscussionTopics(book);
    } catch (error) {
      Utils.showToast(error.message, 'error');
    }
  }

  /**
   * Mostra todos os comentários
   */
  showAllComments() {
    const allComments = this.commentManager.getComments();
    const listEl = document.getElementById('all-comments-list');

    if (!listEl) return;

    if (allComments.length === 0) {
      listEl.innerHTML = '<p class="text-gray-600">Nenhum comentário registrado.</p>';
    } else {
      listEl.innerHTML = allComments.map(comment => `
        <div class="p-4 bg-gray-50 rounded-lg">
          <div class="flex justify-between items-start mb-2">
            <div>
              <strong class="text-blue-700">${Utils.sanitizeString(comment.userName)}</strong>
              <span class="text-xs text-gray-500 ml-2">em ${Utils.formatDate(comment.createdAt)}</span>
            </div>
          </div>
          <p class="text-gray-800">${Utils.sanitizeString(comment.text)}</p>
        </div>
      `).join('');
    }

    this.uiManager.showModal('all-comments-modal');
  }

  /**
   * Mostra gerenciamento de livros (placeholder)
   */
  showManageBooks() {
    Utils.showToast('Use os botões nos cards dos livros para gerenciar.', 'info');
  }

  /**
   * Mostra gerenciamento de alunos (placeholder)
   */
  showManageStudents() {
    const stats = this.commentManager.getParticipationStats();
    const listEl = document.getElementById('student-management-list');

    if (!listEl) return;

    if (stats.length === 0) {
      listEl.innerHTML = '<p class="text-gray-600">Nenhum aluno com comentários registrados.</p>';
    } else {
      listEl.innerHTML = stats.map(stat => `
        <div class="p-4 bg-gray-50 rounded-lg flex justify-between items-center">
          <div>
            <strong class="text-lg">${Utils.sanitizeString(stat.userName)}</strong>
            <p class="text-sm text-gray-600">ID: ${stat.userId}</p>
          </div>
          <div class="text-right">
            <span class="text-2xl font-bold text-blue-600">${stat.count}</span>
            <p class="text-sm text-gray-600">comentários</p>
          </div>
        </div>
      `).join('');
    }

    this.uiManager.showModal('manage-students-modal');
  }
}

// Export para uso em módulos ES6
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppController;
}
