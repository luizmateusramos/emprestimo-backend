const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const JWT_SECRET = process.env.JWT_SECRET || 'seu-secret-super-seguro-123';
const SALT_ROUNDS = 10;

// Registrar novo usuário
const register = async (req, res) => {
  const { name, email, username, cpf, phone, password } = req.body;

  try {
    // Validações básicas
    if (!name || !email || !username || !cpf || !password) {
      return res.status(400).json({ 
        error: 'Campos obrigatórios: name, email, username, cpf, password' 
      });
    }

    // Validar formato de email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Email inválido' });
    }

    // Validar CPF (11 dígitos)
    const cpfClean = cpf.replace(/\D/g, '');
    if (cpfClean.length !== 11) {
      return res.status(400).json({ error: 'CPF deve ter 11 dígitos' });
    }

    // Validar senha mínima
    if (password.length < 6) {
      return res.status(400).json({ 
        error: 'Senha deve ter no mínimo 6 caracteres' 
      });
    }

    // Verificar se email já existe
    const emailExists = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (emailExists.rows.length > 0) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    // Verificar se username já existe
    const usernameExists = await pool.query(
      'SELECT id FROM users WHERE username = $1',
      [username]
    );

    if (usernameExists.rows.length > 0) {
      return res.status(400).json({ error: 'Username já cadastrado' });
    }

    // Verificar se CPF já existe
    const cpfExists = await pool.query(
      'SELECT id FROM users WHERE cpf = $1',
      [cpfClean]
    );

    if (cpfExists.rows.length > 0) {
      return res.status(400).json({ error: 'CPF já cadastrado' });
    }

    // Hash da senha
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Inserir usuário
    const result = await pool.query(
      `INSERT INTO users (name, email, username, cpf, phone, password) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING id, name, email, username, cpf, phone, created_at`,
      [name, email, username, cpfClean, phone, passwordHash]
    );

    const user = result.rows[0];

    res.status(201).json({
      message: 'Usuário cadastrado com sucesso',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        cpf: user.cpf,
        phone: user.phone,
        createdAt: user.created_at,
      },
    });

  } catch (error) {
    console.error('Erro ao registrar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// Login
const login = async (req, res) => {
  const { username, password } = req.body;

  try {
    // Validações básicas
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Username e senha são obrigatórios' 
      });
    }

    // Buscar usuário por username
    const result = await pool.query(
      'SELECT id, name, email, cpf, phone, username, password FROM users WHERE username = $1',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Username ou senha incorretos' });
    }

    const user = result.rows[0];

    // Verificar senha
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return res.status(401).json({ error: 'Username ou senha incorretos' });
    }

    // Gerar token JWT
    const token = jwt.sign(
      { 
        userId: user.id, 
        username: user.username 
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login realizado com sucesso',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username,
        cpf: user.cpf,
        phone: user.phone,
      },
    });

  } catch (error) {
    console.error('Erro ao fazer login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

// Obter dados do usuário autenticado
const getMe = async (req, res) => {
  try {
    const userId = req.userId; // Vem do middleware de autenticação

    const result = await pool.query(
      'SELECT id, name, email, username, cpf, phone, created_at, updated_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    const user = result.rows[0];

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      username: user.username,
      cpf: user.cpf,
      phone: user.phone,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    });

  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
};

module.exports = {
  register,
  login,
  getMe,
};

