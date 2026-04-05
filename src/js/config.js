/**
 * Literosfera - Configuração Centralizada
 * 
 * Este arquivo contém todas as configurações da aplicação,
 * incluindo chaves de API, URLs e constantes globais.
 */

const AppConfig = {
  // Firebase Configuration
  FIREBASE: {
    apiKey: "AIzaSyAvaVqvoJ09JGZk-QeyCPIlcceAuSJtq1E",
    authDomain: "literosferapro.firebaseapp.com",
    projectId: "literosferapro",
    storageBucket: "literosferapro.firebasestorage.app",
    messagingSenderId: "495300045043",
    appId: "1:495300045043:web:7696042930b764e7e06f86"
  },

  // Admin password (em produção, usar autenticação real)
  ADMIN_PASSWORD: 'januesc025',

  // Application settings
  APP_NAME: 'Literosfera',
  VERSION: '3.0.0-Firebase',
  
  // UI Settings
  DEFAULT_BOOK_COVER: 'https://placehold.co/100x150/E0F2F7/000?text=Capa+Indisponível',
  
  // Storage keys
  STORAGE_KEYS: {
    CURRENT_USER: 'literosfera_current_user',
    APP_DATA: 'literosfera_app_data'
  }
};

// Export para uso em módulos ES6 (se necessário)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppConfig;
}
