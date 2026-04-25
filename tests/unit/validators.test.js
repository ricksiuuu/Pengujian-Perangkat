const {
  validateEmail, validatePassword, validateName, validateRole,
  validateTaskTitle, validatePriority, validateStatus, validateDueDate, sanitize
} = require('../../src/utils/validators');

describe('Validators', () => {

  describe('validateEmail', () => {
    test('valid email', () => expect(validateEmail('user@test.com')).toBe(true));
    test('invalid: tanpa @', () => expect(validateEmail('usertest.com')).toBe(false));
    test('invalid: kosong', () => expect(validateEmail('')).toBe(false));
    test('invalid: null', () => expect(validateEmail(null)).toBe(false));
    test('invalid: tanpa domain', () => expect(validateEmail('user@')).toBe(false));
  });

  describe('validatePassword', () => {
    test('valid: 6 karakter', () => expect(validatePassword('abc123')).toBe(true));
    test('valid: lebih panjang', () => expect(validatePassword('password123')).toBe(true));
    test('invalid: kurang 6', () => expect(validatePassword('abc')).toBe(false));
    test('invalid: kosong', () => expect(validatePassword('')).toBe(false));
    test('invalid: null', () => expect(validatePassword(null)).toBe(false));
  });

  describe('validateName', () => {
    test('valid: 2 karakter', () => expect(validateName('Al')).toBe(true));
    test('valid: nama panjang', () => expect(validateName('Budi Santoso')).toBe(true));
    test('invalid: 1 karakter', () => expect(validateName('A')).toBe(false));
    test('invalid: kosong', () => expect(validateName('')).toBe(false));
    test('invalid: null', () => expect(validateName(null)).toBe(false));
  });

  describe('validateRole', () => {
    test('valid: admin', () => expect(validateRole('admin')).toBe(true));
    test('valid: user', () => expect(validateRole('user')).toBe(true));
    test('invalid: superuser', () => expect(validateRole('superuser')).toBe(false));
    test('invalid: kosong', () => expect(validateRole('')).toBe(false));
  });

  describe('validateTaskTitle', () => {
    test('valid: 3 karakter', () => expect(validateTaskTitle('abc')).toBe(true));
    test('valid: judul panjang', () => expect(validateTaskTitle('Buat laporan bulanan')).toBe(true));
    test('invalid: 2 karakter', () => expect(validateTaskTitle('ab')).toBe(false));
    test('invalid: kosong', () => expect(validateTaskTitle('')).toBe(false));
    test('invalid: null', () => expect(validateTaskTitle(null)).toBe(false));
  });

  describe('validatePriority', () => {
    test('valid: low', () => expect(validatePriority('low')).toBe(true));
    test('valid: medium', () => expect(validatePriority('medium')).toBe(true));
    test('valid: high', () => expect(validatePriority('high')).toBe(true));
    test('invalid: urgent', () => expect(validatePriority('urgent')).toBe(false));
    test('invalid: kosong', () => expect(validatePriority('')).toBe(false));
  });

  describe('validateStatus', () => {
    test('valid: todo', () => expect(validateStatus('todo')).toBe(true));
    test('valid: in_progress', () => expect(validateStatus('in_progress')).toBe(true));
    test('valid: done', () => expect(validateStatus('done')).toBe(true));
    test('invalid: pending', () => expect(validateStatus('pending')).toBe(false));
    test('invalid: kosong', () => expect(validateStatus('')).toBe(false));
  });

  describe('validateDueDate', () => {
    test('valid: tanggal benar', () => expect(validateDueDate('2025-12-31')).toBe(true));
    test('valid: null (opsional)', () => expect(validateDueDate(null)).toBe(true));
    test('valid: undefined', () => expect(validateDueDate(undefined)).toBe(true));
    test('invalid: bukan tanggal', () => expect(validateDueDate('bukan-tanggal')).toBe(false));
  });

  describe('sanitize', () => {
    test('hapus tag HTML', () => expect(sanitize('<b>hello</b>')).toBe('bhello/b'));
    test('trim whitespace', () => expect(sanitize('  hello  ')).toBe('hello'));
    test('null → kosong', () => expect(sanitize(null)).toBe(''));
    test('angka → kosong', () => expect(sanitize(123)).toBe(''));
  });
});
