/**
 * Literosfera - Serviço Firebase
 * 
 * Gerencia todas as operações de leitura e escrita
 * no Firebase Firestore para persistência dos dados.
 */

class FirebaseService {
  constructor() {
    this.db = null;
    this.initialized = false;
  }

  /**
   * Inicializa o Firebase
   * @param {Object} firebaseConfig - Configuração do Firebase
   */
  async init(firebaseConfig) {
    if (this.initialized) {
      console.log('Firebase já inicializado.');
      return;
    }

    try {
      // Carrega SDK do Firebase dinamicamente
      await this.loadFirebaseSDK();

      // Inicializa Firebase
      firebase.initializeApp(firebaseConfig);
      this.db = firebase.firestore();

      // Configurações do Firestore
      const settings = { timestampsInSnapshots: true };
      this.db.settings(settings);

      this.initialized = true;
      console.log('Firebase inicializado com sucesso!');
    } catch (error) {
      console.error('Erro ao inicializar Firebase:', error);
      throw new Error('Falha ao inicializar Firebase. Verifique a configuração.');
    }
  }

  /**
   * Carrega SDK do Firebase via CDN
   * @returns {Promise<void>}
   */
  loadFirebaseSDK() {
    return new Promise((resolve, reject) => {
      if (typeof firebase !== 'undefined') {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js';
      script.onload = () => {
        const firestoreScript = document.createElement('script');
        firestoreScript.src = 'https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js';
        firestoreScript.onload = resolve;
        firestoreScript.onerror = reject;
        document.head.appendChild(firestoreScript);
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  /**
   * Valida se o Firebase está configurado corretamente
   * @returns {boolean} True se configurado
   */
  isValidConfig() {
    return this.initialized && this.db !== null;
  }

  /**
   * Busca dados do Firestore
   * @returns {Promise<Object>} Dados da aplicação
   */
  async fetchData() {
    if (!this.isValidConfig()) {
      console.error('ERRO: Firebase não inicializado.');
      throw new Error('Firebase não inicializado. Chame init() primeiro.');
    }

    try {
      const [booksSnapshot, usersSnapshot, commentsSnapshot] = await Promise.all([
        this.db.collection('books').get(),
        this.db.collection('users').get(),
        this.db.collection('comments').get()
      ]);

      const books = [];
      booksSnapshot.forEach(doc => {
        books.push({ id: doc.id, ...doc.data() });
      });

      const users = [];
      usersSnapshot.forEach(doc => {
        users.push({ id: doc.id, ...doc.data() });
      });

      const comments = [];
      commentsSnapshot.forEach(doc => {
        comments.push({ id: doc.id, ...doc.data() });
      });

      return { books, users, comments };
    } catch (error) {
      console.error('Erro ao buscar dados do Firebase:', error);
      // Retorna estrutura vazia em caso de erro
      return { books: [], users: [], comments: [] };
    }
  }

  /**
   * Salva dados no Firestore (coleção específica)
   * @param {string} collection - Nome da coleção
   * @param {Object} data - Dados a serem salvos
   * @param {string} docId - ID do documento (opcional, cria novo se não existir)
   * @returns {Promise<string>} ID do documento salvo
   */
  async saveToCollection(collection, data, docId = null) {
    if (!this.isValidConfig()) {
      throw new Error('Firebase não inicializado.');
    }

    try {
      if (docId) {
        await this.db.collection(collection).doc(docId).set(data);
        return docId;
      } else {
        const docRef = await this.db.collection(collection).add(data);
        return docRef.id;
      }
    } catch (error) {
      console.error(`Erro ao salvar em ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Atualiza documento existente
   * @param {string} collection - Nome da coleção
   * @param {string} docId - ID do documento
   * @param {Object} data - Dados a atualizar
   * @returns {Promise<boolean>} True se atualizado
   */
  async updateInCollection(collection, docId, data) {
    if (!this.isValidConfig()) {
      throw new Error('Firebase não inicializado.');
    }

    try {
      await this.db.collection(collection).doc(docId).update(data);
      return true;
    } catch (error) {
      console.error(`Erro ao atualizar em ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Exclui documento
   * @param {string} collection - Nome da coleção
   * @param {string} docId - ID do documento
   * @returns {Promise<boolean>} True se excluído
   */
  async deleteFromCollection(collection, docId) {
    if (!this.isValidConfig()) {
      throw new Error('Firebase não inicializado.');
    }

    try {
      await this.db.collection(collection).doc(docId).delete();
      return true;
    } catch (error) {
      console.error(`Erro ao excluir de ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Salva todos os dados (books, users, comments)
   * @param {Object} dataToSave - Dados completos
   * @returns {Promise<boolean>} True se salvo
   */
  async saveData(dataToSave) {
    if (!this.isValidConfig()) {
      throw new Error('Firebase não inicializado.');
    }

    try {
      // Usa batch para operações atômicas
      const batch = this.db.batch();

      // Limpa coleções existentes (abordagem simples)
      // Em produção, use uma estratégia mais sofisticada
      if (dataToSave.books) {
        const booksRef = this.db.collection('books');
        const existingBooks = await booksRef.get();
        existingBooks.forEach(doc => batch.delete(doc.ref));

        dataToSave.books.forEach(book => {
          const bookId = book.id || booksRef.doc().id;
          const bookRef = booksRef.doc(bookId);
          batch.set(bookRef, book);
        });
      }

      if (dataToSave.users) {
        const usersRef = this.db.collection('users');
        const existingUsers = await usersRef.get();
        existingUsers.forEach(doc => batch.delete(doc.ref));

        dataToSave.users.forEach(user => {
          const userId = user.id || usersRef.doc().id;
          const userRef = usersRef.doc(userId);
          batch.set(userRef, user);
        });
      }

      if (dataToSave.comments) {
        const commentsRef = this.db.collection('comments');
        const existingComments = await commentsRef.get();
        existingComments.forEach(doc => batch.delete(doc.ref));

        dataToSave.comments.forEach(comment => {
          const commentId = comment.id || commentsRef.doc().id;
          const commentRef = commentsRef.doc(commentId);
          batch.set(commentRef, comment);
        });
      }

      await batch.commit();
      console.log('Dados salvos com sucesso no Firebase.');
      return true;
    } catch (error) {
      console.error('Erro ao salvar dados no Firebase:', error);
      throw error;
    }
  }

  /**
   * Atualiza parcialmente os dados (merge)
   * @param {Object} partialData - Dados parciais para atualizar
   * @returns {Promise<boolean>} True se atualizado
   */
  async updateData(partialData) {
    try {
      if (partialData.books) {
        const booksRef = this.db.collection('books');
        for (const book of partialData.books) {
          if (book.id) {
            await this.updateInCollection('books', book.id, book);
          } else {
            await this.saveToCollection('books', book);
          }
        }
      }

      if (partialData.users) {
        const usersRef = this.db.collection('users');
        for (const user of partialData.users) {
          if (user.id) {
            await this.updateInCollection('users', user.id, user);
          } else {
            await this.saveToCollection('users', user);
          }
        }
      }

      if (partialData.comments) {
        const commentsRef = this.db.collection('comments');
        for (const comment of partialData.comments) {
          if (comment.id) {
            await this.updateInCollection('comments', comment.id, comment);
          } else {
            await this.saveToCollection('comments', comment);
          }
        }
      }

      return true;
    } catch (error) {
      console.error('Erro ao atualizar dados no Firebase:', error);
      throw error;
    }
  }

  /**
   * Escuta mudanças em tempo real em uma coleção
   * @param {string} collection - Nome da coleção
   * @param {Function} callback - Função de callback quando houver mudança
   * @returns {Function} Função para cancelar a escuta
   */
  listenToCollection(collection, callback) {
    if (!this.isValidConfig()) {
      throw new Error('Firebase não inicializado.');
    }

    const unsubscribe = this.db.collection(collection).onSnapshot(
      (snapshot) => {
        const items = [];
        snapshot.forEach(doc => {
          items.push({ id: doc.id, ...doc.data() });
        });
        callback(items);
      },
      (error) => {
        console.error(`Erro ao ouvir coleção ${collection}:`, error);
      }
    );

    return unsubscribe;
  }
}

// Export para uso em módulos ES6
if (typeof module !== 'undefined' && module.exports) {
  module.exports = FirebaseService;
}
