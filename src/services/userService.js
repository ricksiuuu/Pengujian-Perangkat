const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { nextId } = require('../database/db');
const { validateEmail, validatePassword, validateName, validateRole } = require('../utils/validators');

const JWT_SECRET = process.env.JWT_SECRET || 'task-secret-2024';

class UserService {
  constructor(db) {
    this.db = db;
  }

  register({ name, email, password, role = 'user' }) {
    if (!validateName(name)) throw new Error('Nama minimal 2 karakter.');
    if (!validateEmail(email)) throw new Error('Format email tidak valid.');
    if (!validatePassword(password)) throw new Error('Password minimal 6 karakter.');
    if (!validateRole(role)) throw new Error('Role tidak valid.');

    const normalEmail = email.trim().toLowerCase();
    if (this.db.get('users').find({ email: normalEmail }).value()) {
      throw new Error('Email sudah terdaftar.');
    }

    const hashed = bcrypt.hashSync(password, 10);
    const id = nextId(this.db, 'users');
    const user = {
      id,
      name: name.trim(),
      email: normalEmail,
      password: hashed,
      role,
      created_at: new Date().toISOString()
    };

    this.db.get('users').push(user).write();
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  login(email, password) {
    if (!validateEmail(email)) throw new Error('Format email tidak valid.');
    if (!password) throw new Error('Password wajib diisi.');

    const user = this.db.get('users').find({ email: email.trim().toLowerCase() }).value();
    if (!user || !bcrypt.compareSync(password, user.password)) {
      throw new Error('Email atau password salah.');
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    const { password: _, ...userWithoutPassword } = user;
    return { token, user: userWithoutPassword };
  }

  getUserById(id) {
    const user = this.db.get('users').find({ id }).value();
    if (!user) throw new Error('User tidak ditemukan.');
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  getAllUsers() {
    return this.db.get('users').map(u => {
      const { password, ...rest } = u;
      return rest;
    }).value();
  }

  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch {
      throw new Error('Token tidak valid.');
    }
  }
}

module.exports = UserService;
