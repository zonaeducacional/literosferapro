/**
 * Literosfera - Serviço de API JSONBin
 * 
 * Gerencia todas as operações de leitura e escrita
 * na API do JSONBin.io para persistência dos dados.
 */

class JsonBinService {
  constructor(apiKey, binId) {
    this.apiKey = apiKey;
    this.binId = binId;
    this.baseUrl = `https://api.jsonbin.io/v3/b/${binId}`;
    this.headers = {
      'X-Master-Key': this.apiKey,
      'Content-Type': 'application/json'
    };
  }

  /**
   * Valida se as credenciais estão configuradas corretamente
   * @returns {boolean} True se credenciais são válidas
   */
  isValidConfig() {
    return this.apiKey && 
           this.binId && 
           this.apiKey !== 'YOUR_JSONBIN_API_KEY' && 
           this.binId !== 'YOUR_JSONBIN_BIN_ID';
  }

  /**
   * Busca dados do JSONBin
   * @returns {Promise<Object>} Dados da aplicação
   */
  async fetchData() {
    if (!this.isValidConfig()) {
      console.error('ERRO: Credenciais do JSONBin não configuradas corretamente.');
      throw new Error('Configuração inválida do JSONBin. Por favor, configure API_KEY e BIN_ID.');
    }

    try {
      const response = await fetch(this.baseUrl, {
        method: 'GET',
        headers: this.headers
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      // JSONBin envolve os dados no campo 'record'
      return data.record || { books: [], users: [], comments: [] };
    } catch (error) {
      console.error('Erro ao buscar dados do JSONBin:', error);
      // Retorna estrutura vazia em caso de erro
      return { books: [], users: [], comments: [] };
    }
  }

  /**
   * Salva dados no JSONBin (sobrescreve dados existentes)
   * @param {Object} dataToSave - Dados a serem salvos
   * @returns {Promise<boolean>} True se salvo com sucesso
   */
  async saveData(dataToSave) {
    if (!this.isValidConfig()) {
      console.error('ERRO: Não é possível salvar. Credenciais do JSONBin inválidas.');
      throw new Error('Configuração inválida do JSONBin.');
    }

    try {
      const response = await fetch(this.baseUrl, {
        method: 'PUT',
        headers: this.headers,
        body: JSON.stringify(dataToSave)
      });

      if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(
          `HTTP ${response.status}: ${response.statusText} - ${errorBody}`
        );
      }

      console.log('Dados salvos com sucesso no JSONBin.');
      return true;
    } catch (error) {
      console.error('Erro ao salvar dados no JSONBin:', error);
      throw error;
    }
  }

  /**
   * Atualiza parcialmente os dados (merge)
   * @param {Object} partialData - Dados parciais para atualizar
   * @returns {Promise<boolean>} True se atualizado com sucesso
   */
  async updateData(partialData) {
    const currentData = await this.fetchData();
    const mergedData = {
      ...currentData,
      ...partialData,
      books: partialData.books || currentData.books,
      users: partialData.users || currentData.users,
      comments: partialData.comments || currentData.comments
    };
    return await this.saveData(mergedData);
  }
}

// Export para uso em módulos ES6
if (typeof module !== 'undefined' && module.exports) {
  module.exports = JsonBinService;
}
