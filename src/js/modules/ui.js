/**
 * Literosfera - Gerenciador de UI e Modais
 * 
 * Gerencia exibição de modais, notificações e elementos da interface.
 */

class UIManager {
  constructor() {
    this.activeModal = null;
  }

  /**
   * Exibe um modal pelo ID
   * @param {string} modalId - ID do elemento modal
   */
  showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.style.display = 'flex';
      this.activeModal = modal;
      
      // Foca no primeiro input se existir
      const firstInput = modal.querySelector('input:not([type="hidden"]), textarea');
      if (firstInput) {
        setTimeout(() => firstInput.focus(), 100);
      }
    }
  }

  /**
   * Fecha um modal pelo ID
   * @param {string} modalId - ID do elemento modal
   */
  closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.style.display = 'none';
      if (this.activeModal === modal) {
        this.activeModal = null;
      }
    }
  }

  /**
   * Fecha todos os modais abertos
   */
  closeAllModals() {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
      modal.style.display = 'none';
    });
    this.activeModal = null;
  }

  /**
   * Exibe confirmação customizada
   * @param {string} message - Mensagem de confirmação
   * @returns {Promise<boolean>} True se confirmado
   */
  showConfirmation(message) {
    return new Promise((resolve) => {
      const modal = document.getElementById('confirmation-modal');
      const messageEl = document.getElementById('confirmation-message');
      const confirmBtn = document.getElementById('confirm-yes');
      const cancelBtn = document.getElementById('confirm-no');

      if (!modal || !messageEl) {
        console.error('Elementos do modal de confirmação não encontrados.');
        resolve(false);
        return;
      }

      messageEl.textContent = message;
      this.showModal('confirmation-modal');

      const cleanup = () => {
        confirmBtn.removeEventListener('click', onConfirm);
        cancelBtn.removeEventListener('click', onCancel);
      };

      const onConfirm = () => {
        cleanup();
        this.closeModal('confirmation-modal');
        resolve(true);
      };

      const onCancel = () => {
        cleanup();
        this.closeModal('confirmation-modal');
        resolve(false);
      };

      confirmBtn.addEventListener('click', onConfirm);
      cancelBtn.addEventListener('click', onCancel);
    });
  }

  /**
   * Limpa campos de formulário
   * @param {string} formId - ID do formulário
   */
  clearForm(formId) {
    const form = document.getElementById(formId);
    if (form) {
      form.reset();
    }
  }

  /**
   * Habilita ou desabilita botão
   * @param {string} buttonId - ID do botão
   * @param {boolean} disabled - Estado do botão
   */
  setButtonDisabled(buttonId, disabled) {
    const button = document.getElementById(buttonId);
    if (button) {
      button.disabled = disabled;
      button.classList.toggle('opacity-50', disabled);
      button.classList.toggle('cursor-not-allowed', disabled);
    }
  }

  /**
   * Atualiza texto de um elemento
   * @param {string} elementId - ID do elemento
   * @param {string} text - Novo texto
   */
  updateText(elementId, text) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = text;
    }
  }

  /**
   * Atualiza HTML de um elemento
   * @param {string} elementId - ID do elemento
   * @param {string} html - Novo HTML
   */
  updateHTML(elementId, html) {
    const element = document.getElementById(elementId);
    if (element) {
      element.innerHTML = html;
    }
  }

  /**
   * Toggle visibilidade de elemento
   * @param {string} elementId - ID do elemento
   * @param {boolean} visible - True para mostrar
   */
  toggleVisibility(elementId, visible) {
    const element = document.getElementById(elementId);
    if (element) {
      element.classList.toggle('hidden', !visible);
    }
  }

  /**
   * Adiciona classe CSS a elemento
   * @param {string} elementId - ID do elemento
   * @param {string} className - Nome da classe
   */
  addClass(elementId, className) {
    const element = document.getElementById(elementId);
    if (element) {
      element.classList.add(className);
    }
  }

  /**
   * Remove classe CSS de elemento
   * @param {string} elementId - ID do elemento
   * @param {string} className - Nome da classe
   */
  removeClass(elementId, className) {
    const element = document.getElementById(elementId);
    if (element) {
      element.classList.remove(className);
    }
  }

  /**
   * Rola página para elemento
   * @param {string} elementId - ID do elemento
   */
  scrollToElement(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}

// Export para uso em módulos ES6
if (typeof module !== 'undefined' && module.exports) {
  module.exports = UIManager;
}
