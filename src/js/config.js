/**
 * Literosfera - Configuração Centralizada
 * 
 * Este arquivo contém todas as configurações da aplicação,
 * incluindo chaves de API, URLs e constantes globais.
 */

const AppConfig = {
  // JSONBin API Configuration
  // Substitua pelas suas credenciais reais do JSONBin.io
  JSONBIN: {
    API_KEY: '$2a$10$IpQx6P1TYM.APoaVOe8YTebLap8hnOPm5uuq5XhwiLS3YqgMP.g8e',
    BIN_ID: '6835db578561e97a501c324b',
    BASE_URL: 'https://api.jsonbin.io/v3/b'
  },

  // Admin password (em produção, usar autenticação real)
  ADMIN_PASSWORD: 'januesc025',

  // Application settings
  APP_NAME: 'Literosfera',
  VERSION: '2.0.0',
  
  // UI Settings
  DEFAULT_BOOK_COVER: 'https://placehold.co/100x150/E0F2F7/000?text=Capa+Indisponível',
  
  // Storage keys
  STORAGE_KEYS: {
    CURRENT_USER: 'literosfera_current_user',
    APP_DATA: 'literosfera_app_data'
  }
};

// Constrói a URL completa do JSONBin
AppConfig.JSONBIN.URL = `${AppConfig.JSONBIN.BASE_URL}/${AppConfig.JSONBIN.BIN_ID}`;

// Export para uso em módulos ES6 (se necessário)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppConfig;
}
