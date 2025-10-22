# Backend - Sistema de Empréstimos

API REST com Node.js e Express para autenticação e cadastro de clientes.

## 🚀 Tecnologias

- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **PostgreSQL** - Banco de dados
- **JWT** - Autenticação
- **Bcrypt** - Hash de senhas

## 📁 Estrutura de Pastas

```
backend/
├── config/
│   └── database.js       # Configuração do banco
├── controllers/
│   └── authController.js # Lógica de autenticação
├── middlewares/
│   └── authMiddleware.js # Middleware JWT
├── routes/
│   └── authRoutes.js     # Rotas da API
├── server.js             # Servidor principal
├── package.json
└── README.md
```

## 🔧 Instalação

```bash
cd backend
npm install
```

## ⚙️ Configuração

As credenciais do banco já estão configuradas como padrão no código:

```
DB_HOST=localhost
DB_PORT=5432
DB_NAME=emprestimo
DB_USER=luiz
DB_PASSWORD=senha001
```

Opcionalmente, você pode criar um arquivo `.env` para sobrescrever:

```env
PORT=4000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=emprestimo
DB_USER=luiz
DB_PASSWORD=senha001
JWT_SECRET=seu-secret-super-seguro-123
```

## 🚀 Executar

### Modo desenvolvimento (com hot reload):
```bash
npm run dev
```

### Modo produção:
```bash
npm start
```

O servidor estará disponível em: `http://localhost:4000`

## 📡 Endpoints

### 1. Registrar Usuário

**POST** `/api/auth/register`

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "cpf": "12345678901",
  "phone": "11987654321",
  "password": "senha123"
}
```

**Resposta (201):**
```json
{
  "message": "Usuário cadastrado com sucesso",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@email.com",
    "cpf": "12345678901",
    "phone": "11987654321",
    "createdAt": "2025-10-22T12:00:00.000Z"
  }
}
```

### 2. Login

**POST** `/api/auth/login`

**Body:**
```json
{
  "email": "joao@email.com",
  "password": "senha123"
}
```

**Resposta (200):**
```json
{
  "message": "Login realizado com sucesso",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "João Silva",
    "email": "joao@email.com",
    "cpf": "12345678901",
    "phone": "11987654321"
  }
}
```

### 3. Obter Dados do Usuário (Protegido)

**GET** `/api/auth/me`

**Headers:**
```
Authorization: Bearer SEU_TOKEN_AQUI
```

**Resposta (200):**
```json
{
  "id": 1,
  "name": "João Silva",
  "email": "joao@email.com",
  "cpf": "12345678901",
  "phone": "11987654321",
  "createdAt": "2025-10-22T12:00:00.000Z",
  "updatedAt": "2025-10-22T12:00:00.000Z"
}
```

## 🧪 Testar a API

### Usando cURL:

**Registrar:**
```bash
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Maria Santos",
    "email": "maria@email.com",
    "cpf": "98765432109",
    "phone": "11912345678",
    "password": "senha123"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "maria@email.com",
    "password": "senha123"
  }'
```

**Obter Perfil:**
```bash
curl -X GET http://localhost:4000/api/auth/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

## ✅ Validações Implementadas

### Cadastro:
- ✅ Campos obrigatórios: name, email, cpf, password
- ✅ Email no formato válido
- ✅ CPF com 11 dígitos
- ✅ Senha mínima de 6 caracteres
- ✅ Email único no banco
- ✅ CPF único no banco
- ✅ Senha hasheada com bcrypt

### Login:
- ✅ Email e senha obrigatórios
- ✅ Verificação de senha com bcrypt
- ✅ Geração de token JWT (válido por 24h)

### Rotas Protegidas:
- ✅ Validação de token JWT
- ✅ Formato Bearer token

## 🔒 Segurança

- Senhas hasheadas com bcrypt (10 rounds)
- Autenticação stateless com JWT
- Tokens expiram em 24 horas
- CORS habilitado
- Proteção contra SQL injection (prepared statements)

## 🐛 Tratamento de Erros

Todos os endpoints retornam erros padronizados:

```json
{
  "error": "Mensagem de erro descritiva"
}
```

Códigos HTTP usados:
- `200` - Sucesso
- `201` - Criado com sucesso
- `400` - Requisição inválida
- `401` - Não autenticado
- `404` - Não encontrado
- `500` - Erro interno do servidor

## 📝 Próximos Passos

- [ ] Rate limiting
- [ ] Refresh token
- [ ] Recuperação de senha
- [ ] Logs estruturados
- [ ] Testes automatizados
- [ ] Documentação Swagger/OpenAPI

