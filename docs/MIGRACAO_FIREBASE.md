# Literosfera - Guia de Migração para Firebase

## 📋 Resumo das Alterações

O sistema foi migrado do **JSONBin** para o **Firebase Firestore**. Abaixo estão todas as mudanças realizadas e os passos necessários para configurar o ambiente.

---

## ✅ O que foi feito

### 1. **Novo Serviço Firebase** (`src/js/services/firebase.js`)
   - Criada a classe `FirebaseService` com todos os métodos necessários
   - Implementadas operações CRUD no Firestore
   - Suporte a leitura em tempo real com `onSnapshot`
   - Carregamento dinâmico do SDK do Firebase

### 2. **Configuração Atualizada** (`src/js/config.js`)
   - Removidas configurações do JSONBin
   - Adicionadas credenciais do Firebase fornecidas
   - Versão atualizada para `3.0.0-Firebase`

### 3. **Controller Principal Atualizado** (`src/js/modules/app.js`)
   - Substituído `JsonBinService` por `FirebaseService`
   - Inicialização do Firebase na inicialização da aplicação

### 4. **HTML Atualizado** (`index.html`)
   - Adicionados scripts do Firebase SDK (v8.10.1)
   - Substituído `api.js` por `firebase.js`

---

## 🔧 Passo a Passo para Configurar no Firebase Console

### **Passo 1: Acesse o Firebase Console**
1. Vá até [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Selecione o projeto **literosferapro**

### **Passo 2: Crie o Banco de Dados Firestore**
1. No menu lateral, clique em **"Criar banco de dados"** (ou "Firestore Database")
2. Escolha **"Iniciar no modo de teste"** (para desenvolvimento)
   - ⚠️ **Importante**: Em produção, configure regras de segurança adequadas
3. Selecione uma localização (recomendado: `southamerica-east1` para Brasil)
4. Clique em **"Ativar"**

### **Passo 3: Configure as Regras de Segurança (Modo Teste)**
No Firestore, vá em **"Regras"** e cole:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

⚠️ **Atenção**: Esta configuração permite leitura/escrita pública. Para produção, implemente autenticação adequada.

### **Passo 4: Crie as Coleções Iniciais**
No Firestore, crie manualmente as seguintes coleções vazias:
- `books`
- `users`
- `comments`

Ou deixe que a própria aplicação criará automaticamente ao primeiro uso.

### **Passo 5: Teste a Aplicação**
1. Abra o arquivo `index.html` em um navegador
2. Faça login como professor (senha: `januesc025`)
3. Adicione um livro de teste
4. Verifique no Firebase Console se os dados foram salvos nas coleções

---

## 📊 Estrutura dos Dados no Firestore

### Coleção `books`
```javascript
{
  id: "_abc123",
  title: "Dom Casmurro",
  author: "Machado de Assis",
  description: "Descrição do livro...",
  coverImage: "https://...",
  topics: [
    {
      id: "_xyz789",
      text: "Tópico de discussão",
      createdAt: "2025-01-01T00:00:00Z"
    }
  ],
  createdAt: "2025-01-01T00:00:00Z"
}
```

### Coleção `users`
```javascript
{
  id: "_user123",
  name: "João Silva",
  role: "student", // ou "admin"
  createdAt: "2025-01-01T00:00:00Z"
}
```

### Coleção `comments`
```javascript
{
  id: "_comment456",
  bookId: "_abc123",
  userId: "_user123",
  userName: "João Silva",
  text: "Ótimo livro!",
  createdAt: "2025-01-01T00:00:00Z"
}
```

---

## 🔐 Regras de Segurança para Produção

Quando estiver pronto para produção, use regras mais restritivas:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Leitura pública para todos
    match /books/{bookId} {
      allow read: if true;
      allow write: if request.auth != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /comments/{commentId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
                               request.auth.uid == resource.data.userId;
    }
    
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 🚀 Vantagens da Migração

| Característica | JSONBin | Firebase Firestore |
|---------------|---------|-------------------|
| **Tempo Real** | ❌ Não | ✅ Sim (onSnapshot) |
| **Limite de Dados** | 500KB (free) | 1GB (free) |
| **Leituras/mês** | Ilimitadas | 50K (free) |
| **Escritas/mês** | Ilimitadas | 20K (free) |
| **Armazenamento** | 500KB | 1GB |
| **Latência** | Alta | Baixa (CDN global) |
| **Escalabilidade** | Limitada | Automática |

---

## 🛠️ Solução de Problemas

### Erro: "Firebase não inicializado"
- Verifique se os scripts do Firebase estão carregados antes do seu código
- Confira as credenciais no `config.js`

### Erro: "Permissão negada"
- Verifique as regras de segurança no Firebase Console
- Certifique-se de que o Firestore está criado

### Dados não aparecem
- Abra o Console do Navegador (F12) e verifique erros
- Confirme se as coleções foram criadas no Firebase

---

## 📞 Suporte

Para dúvidas sobre configuração do Firebase:
- [Documentação Oficial](https://firebase.google.com/docs/firestore)
- [Console Firebase](https://console.firebase.google.com/)

---

**Última atualização**: Janeiro de 2025  
**Versão**: 3.0.0-Firebase
