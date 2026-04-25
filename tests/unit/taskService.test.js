const { createDatabase } = require('../../src/database/db');
const UserService = require('../../src/services/userService');
const TaskService = require('../../src/services/taskService');

describe('TaskService', () => {
  let db, userSvc, taskSvc, user;

  beforeEach(() => {
    db = createDatabase();
    userSvc = new UserService(db);
    taskSvc = new TaskService(db);
    user = userSvc.register({ name: 'User', email: 'user@test.com', password: 'pass123' });
  });
  afterEach(() => db.close());

  describe('createTask', () => {
    test('berhasil buat task', () => {
      const t = taskSvc.createTask(user.id, { title: 'Buat laporan', priority: 'high' });
      expect(t).toHaveProperty('id');
      expect(t.title).toBe('Buat laporan');
      expect(t.status).toBe('todo');
    });
    test('gagal: judul terlalu pendek', () => {
      expect(() => taskSvc.createTask(user.id, { title: 'ab' })).toThrow('Judul tugas minimal 3 karakter.');
    });
    test('gagal: priority tidak valid', () => {
      expect(() => taskSvc.createTask(user.id, { title: 'Task', priority: 'urgent' })).toThrow('Priority tidak valid.');
    });
    test('gagal: due_date tidak valid', () => {
      expect(() => taskSvc.createTask(user.id, { title: 'Task', due_date: 'bukan-tanggal' })).toThrow('Format tanggal tidak valid.');
    });
  });

  describe('getTaskById', () => {
    test('berhasil ambil task', () => {
      const t = taskSvc.createTask(user.id, { title: 'Task Test' });
      expect(taskSvc.getTaskById(t.id).id).toBe(t.id);
    });
    test('gagal: tidak ditemukan', () => {
      expect(() => taskSvc.getTaskById(9999)).toThrow('Task tidak ditemukan.');
    });
  });

  describe('getTasksByUser', () => {
    test('ambil task user', () => {
      taskSvc.createTask(user.id, { title: 'Task 1' });
      taskSvc.createTask(user.id, { title: 'Task 2' });
      expect(taskSvc.getTasksByUser(user.id).length).toBe(2);
    });
    test('filter by status', () => {
      const t = taskSvc.createTask(user.id, { title: 'Task' });
      taskSvc.updateTask(t.id, user.id, { status: 'done' });
      expect(taskSvc.getTasksByUser(user.id, { status: 'done' }).length).toBe(1);
    });
  });

  describe('updateTask', () => {
    test('berhasil update status', () => {
      const t = taskSvc.createTask(user.id, { title: 'Task' });
      const updated = taskSvc.updateTask(t.id, user.id, { status: 'done' });
      expect(updated.status).toBe('done');
    });
    test('gagal: task tidak ditemukan', () => {
      expect(() => taskSvc.updateTask(9999, user.id, { status: 'done' })).toThrow('Task tidak ditemukan.');
    });
    test('gagal: bukan pemilik task', () => {
      const t = taskSvc.createTask(user.id, { title: 'Task' });
      expect(() => taskSvc.updateTask(t.id, 9999, { status: 'done' })).toThrow('Anda tidak memiliki akses ke task ini.');
    });
    test('gagal: status tidak valid', () => {
      const t = taskSvc.createTask(user.id, { title: 'Task' });
      expect(() => taskSvc.updateTask(t.id, user.id, { status: 'pending' })).toThrow('Status tidak valid.');
    });
  });

  describe('deleteTask', () => {
    test('berhasil hapus task', () => {
      const t = taskSvc.createTask(user.id, { title: 'Task' });
      expect(taskSvc.deleteTask(t.id, user.id).message).toBe('Task berhasil dihapus.');
    });
    test('gagal: tidak ditemukan', () => {
      expect(() => taskSvc.deleteTask(9999, user.id)).toThrow('Task tidak ditemukan.');
    });
    test('gagal: bukan pemilik', () => {
      const t = taskSvc.createTask(user.id, { title: 'Task' });
      expect(() => taskSvc.deleteTask(t.id, 9999)).toThrow('Anda tidak memiliki akses ke task ini.');
    });
  });

  describe('getStatistics', () => {
    test('statistik benar', () => {
      taskSvc.createTask(user.id, { title: 'Task 1', priority: 'high' });
      taskSvc.createTask(user.id, { title: 'Task 2' });
      const s = taskSvc.getStatistics(user.id);
      expect(s.total).toBe(2);
      expect(s.todo).toBe(2);
      expect(s.high_priority).toBe(1);
    });
  });
});
