# Literosfera

Plataforma de Leitura Literária e Discussão de Livros para uso educacional.

## 📖 Sobre o Projeto

Literosfera é uma aplicação web desenvolvida para facilitar a discussão e acompanhamento de leituras literárias em ambiente escolar. Permite que professores gerenciem livros, tópicos de discussão e acompanhem a participação dos alunos através de comentários.

### Funcionalidades

- **Autenticação de Usuários**
  - Login para alunos e professores
  - Sessão persistente via localStorage
  - Senha de acesso para administradores (professores)

- **Gerenciamento de Livros** (Professores)
  - Adicionar novos livros com título, autor, descrição e capa
  - Editar informações de livros existentes
  - Excluir livros do catálogo

- **Tópicos de Discussão** (Professores)
  - Criar tópicos de discussão para cada livro
  - Remover tópicos quando necessário

- **Comentários** (Todos os usuários)
  - Comentar em livros
  - Visualizar todos os comentários de um livro
  - Histórico completo de participação

- **Acompanhamento de Participação**
  - Alunos: Visualizam seu próprio contador de comentários
  - Professores: Dashboard com estatísticas de participação por aluno

## 🏗️ Estrutura do Projeto

```
literosfera/
├── index.html              # Página principal
├── src/
│   ├── css/
│   │   └── styles.css      # Estilos customizados
│   └── js/
│       ├── config.js       # Configurações da aplicação
│       ├── utils/
│       │   └── helpers.js  # Funções utilitárias
│       ├── services/
│       │   └── api.js      # Serviço de API JSONBin
│       └── modules/
│           ├── app.js      # Controlador principal
│           ├── auth.js     # Gerenciador de autenticação
│           ├── books.js    # Gerenciador de livros
│           ├── comments.js # Gerenciador de comentários
│           └── ui.js       # Gerenciador de UI/Modais
├── assets/
│   └── images/             # Imagens do projeto
└── docs/                   # Documentação adicional
```

## 🚀 Como Usar

### Pré-requisitos

1. Conta no [JSONBin.io](https://jsonbin.io/) para armazenamento de dados
2. Navegador web moderno (Chrome, Firefox, Edge, Safari)

### Configuração Inicial

1. **Crie uma conta no JSONBin.io**
   - Acesse https://jsonbin.io/
   - Faça cadastro gratuito
   - Crie um novo Bin com a seguinte estrutura inicial:
   ```json
   {
     "books": [],
     "users": [],
     "comments": []
   }
   ```

2. **Configure as credenciais**
   - No arquivo `src/js/config.js`, substitua:
   ```javascript
   const AppConfig = {
     JSONBIN: {
       API_KEY: 'SUA_CHAVE_API_AQUI',
       BIN_ID: 'SEU_ID_DO_BIN_AQUI',
       // ...
     },
     // ...
   };
   ```

3. **Abra a aplicação**
   - Basta abrir o arquivo `index.html` em um navegador
   - Ou use um servidor local (recomendado):
   ```bash
   # Com Python
   python -m http.server 8000
   
   # Com Node.js (npx)
   npx serve .
   ```

### Acessando a Aplicação

**Como Aluno:**
1. Digite seu nome completo
2. Selecione "Aluno(a)"
3. Clique em "Entrar"

**Como Professor:**
1. Digite seu nome
2. Selecione "Professor(a) (Admin)"
3. Digite a senha do professor (configurada em `config.js`)
4. Clique em "Entrar"

## 🔧 Personalização

### Alterar Senha do Professor

Edite o arquivo `src/js/config.js`:
```javascript
const AppConfig = {
  ADMIN_PASSWORD: 'nova_senha_aqui',
  // ...
};
```

### Cores e Temas

O projeto utiliza Tailwind CSS via CDN. Para personalizar:
- Edite o arquivo `src/css/styles.css`
- Ou configure o Tailwind conforme documentação oficial

## 📝 Tecnologias Utilizadas

- **HTML5** - Estrutura semântica
- **CSS3** - Estilização customizada
- **Tailwind CSS** - Framework utilitário de CSS
- **JavaScript (ES6+)** - Lógica da aplicação
- **JSONBin.io** - Backend como serviço para persistência de dados
- **Google Fonts** - Fonte Inter

## 🔒 Segurança

⚠️ **Importante:** Esta aplicação foi desenvolvida para uso educacional em ambiente controlado. Para produção, considere:

- Implementar autenticação real com backend dedicado
- Não expor chaves de API no código frontend
- Usar HTTPS em produção
- Implementar validação e sanitização de dados no servidor

## 📄 Licença

Projeto desenvolvido para fins educacionais.

## 👨‍🏫 Créditos

Desenvolvido para o projeto LPT - Escola Januário E. de Lima  
Professor: Sérgio Araújo

---

**Ano:** 2025  
**Versão:** 2.0.0
