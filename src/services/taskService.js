const { nextId } = require('../database/db');
const { validateTaskTitle, validatePriority, validateStatus, validateDueDate, sanitize } = require('../utils/validators');

class TaskService {
  constructor(db) {
    this.db = db;
  }

  createTask(userId, { title, description, priority = 'medium', due_date }) {
    if (!validateTaskTitle(title)) throw new Error('Judul tugas minimal 3 karakter.');
    if (!validatePriority(priority)) throw new Error('Priority tidak valid.');
    if (!validateDueDate(due_date)) throw new Error('Format tanggal tidak valid.');

    const id = nextId(this.db, 'tasks');
    const task = {
      id,
      user_id: userId,
      title: sanitize(title),
      description: sanitize(description || ''),
      priority,
      status: 'todo',
      due_date: due_date || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.db.get('tasks').push(task).write();
    return task;
  }

  getTaskById(id) {
    const task = this.db.get('tasks').find({ id }).value();
    if (!task) throw new Error('Task tidak ditemukan.');
    return task;
  }

  getTasksByUser(userId, filters = {}) {
    let tasks = this.db.get('tasks').filter({ user_id: userId }).value();

    if (filters.status) tasks = tasks.filter(t => t.status === filters.status);
    if (filters.priority) tasks = tasks.filter(t => t.priority === filters.priority);

    return tasks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  getAllTasks(filters = {}) {
    let tasks = this.db.get('tasks').value();

    if (filters.status) tasks = tasks.filter(t => t.status === filters.status);
    if (filters.priority) tasks = tasks.filter(t => t.priority === filters.priority);

    return tasks.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  updateTask(id, userId, updates) {
    const task = this.db.get('tasks').find({ id }).value();
    if (!task) throw new Error('Task tidak ditemukan.');
    if (task.user_id !== userId) throw new Error('Anda tidak memiliki akses ke task ini.');

    if (updates.title !== undefined && !validateTaskTitle(updates.title)) {
      throw new Error('Judul tugas minimal 3 karakter.');
    }
    if (updates.priority !== undefined && !validatePriority(updates.priority)) {
      throw new Error('Priority tidak valid.');
    }
    if (updates.status !== undefined && !validateStatus(updates.status)) {
      throw new Error('Status tidak valid.');
    }
    if (updates.due_date !== undefined && !validateDueDate(updates.due_date)) {
      throw new Error('Format tanggal tidak valid.');
    }

    const newData = { ...updates, updated_at: new Date().toISOString() };
    if (newData.title) newData.title = sanitize(newData.title);
    if (newData.description !== undefined) newData.description = sanitize(newData.description);

    this.db.get('tasks').find({ id }).assign(newData).write();
    return this.getTaskById(id);
  }

  deleteTask(id, userId) {
    const task = this.db.get('tasks').find({ id }).value();
    if (!task) throw new Error('Task tidak ditemukan.');
    if (task.user_id !== userId) throw new Error('Anda tidak memiliki akses ke task ini.');

    this.db.get('tasks').remove({ id }).write();
    return { message: 'Task berhasil dihapus.' };
  }

  getStatistics(userId) {
    const tasks = this.db.get('tasks').filter({ user_id: userId }).value();
    return {
      total: tasks.length,
      todo: tasks.filter(t => t.status === 'todo').length,
      in_progress: tasks.filter(t => t.status === 'in_progress').length,
      done: tasks.filter(t => t.status === 'done').length,
      high_priority: tasks.filter(t => t.priority === 'high').length
    };
  }
}

module.exports = TaskService;
