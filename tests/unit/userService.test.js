const { createDatabase } = require('../../src/database/db');
const UserService = require('../../src/services/userService');

describe('UserService', () => {
  let db, svc;
  beforeEach(() => { db = createDatabase(); svc = new UserService(db); });
  afterEach(() => db.close());

  describe('register', () => {
    test('berhasil daftar user baru', () => {
      const u = svc.register({ name: 'Budi', email: 'budi@test.com', password: 'pass123' });
      expect(u).toHaveProperty('id');
      expect(u.email).toBe('budi@test.com');
      expect(u.role).toBe('user');
      expect(u).not.toHaveProperty('password');
    });
    test('berhasil daftar admin', () => {
      const u = svc.register({ name: 'Admin', email: 'admin@test.com', password: 'pass123', role: 'admin' });
      expect(u.role).toBe('admin');
    });
    test('gagal: email duplikat', () => {
      svc.register({ name: 'Andi', email: 'dup@test.com', password: 'pass123' });
      expect(() => svc.register({ name: 'Budi', email: 'dup@test.com', password: 'pass456' }))
        .toThrow('Email sudah terdaftar.');
    });
    test('gagal: email tidak valid', () => {
      expect(() => svc.register({ name: 'Andi', email: 'invalid', password: 'pass123' }))
        .toThrow('Format email tidak valid.');
    });
    test('gagal: password pendek', () => {
      expect(() => svc.register({ name: 'Andi', email: 'a@b.com', password: '123' }))
        .toThrow('Password minimal 6 karakter.');
    });
    test('gagal: nama terlalu pendek', () => {
      expect(() => svc.register({ name: 'A', email: 'a@b.com', password: 'pass123' }))
        .toThrow('Nama minimal 2 karakter.');
    });
    test('gagal: role tidak valid', () => {
      expect(() => svc.register({ name: 'Andi', email: 'a@b.com', password: 'pass123', role: 'god' }))
        .toThrow('Role tidak valid.');
    });
  });

  describe('login', () => {
    beforeEach(() => svc.register({ name: 'Test', email: 'test@test.com', password: 'pass123' }));
    test('berhasil login', () => {
      const r = svc.login('test@test.com', 'pass123');
      expect(r).toHaveProperty('token');
      expect(r.user.email).toBe('test@test.com');
    });
    test('gagal: password salah', () => {
      expect(() => svc.login('test@test.com', 'wrong')).toThrow('Email atau password salah.');
    });
    test('gagal: email tidak ada', () => {
      expect(() => svc.login('no@test.com', 'pass123')).toThrow('Email atau password salah.');
    });
    test('gagal: email tidak valid', () => {
      expect(() => svc.login('invalid', 'pass123')).toThrow('Format email tidak valid.');
    });
  });

  describe('getUserById', () => {
    test('berhasil ambil user', () => {
      const u = svc.register({ name: 'Cari', email: 'cari@test.com', password: 'pass123' });
      expect(svc.getUserById(u.id).id).toBe(u.id);
    });
    test('gagal: tidak ditemukan', () => {
      expect(() => svc.getUserById(9999)).toThrow('User tidak ditemukan.');
    });
  });

  describe('verifyToken', () => {
    test('token valid', () => {
      svc.register({ name: 'Tok', email: 'tok@test.com', password: 'pass123' });
      const { token } = svc.login('tok@test.com', 'pass123');
      expect(svc.verifyToken(token)).toHaveProperty('id');
    });
    test('token tidak valid', () => {
      expect(() => svc.verifyToken('bad.token')).toThrow('Token tidak valid.');
    });
  });
});
