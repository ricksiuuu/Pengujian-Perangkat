const express = require('express');
const TaskService = require('../services/taskService');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

module.exports = (db) => {
  const router = express.Router();
  const svc = new TaskService(db);

  // POST /api/tasks
  router.post('/', authenticate, (req, res) => {
    try {
      const task = svc.createTask(req.user.id, req.body);
      res.status(201).json({ success: true, data: task, message: 'Task berhasil dibuat.' });
    } catch (e) {
      res.status(400).json({ success: false, message: e.message });
    }
  });

  // GET /api/tasks/my
  router.get('/my', authenticate, (req, res) => {
    const tasks = svc.getTasksByUser(req.user.id, req.query);
    res.json({ success: true, data: tasks, total: tasks.length });
  });

  // GET /api/tasks/stats
  router.get('/stats', authenticate, (req, res) => {
    const stats = svc.getStatistics(req.user.id);
    res.json({ success: true, data: stats });
  });

  // GET /api/tasks (admin only)
  router.get('/', authenticate, authorizeAdmin, (req, res) => {
    const tasks = svc.getAllTasks(req.query);
    res.json({ success: true, data: tasks, total: tasks.length });
  });

  // GET /api/tasks/:id
  router.get('/:id', authenticate, (req, res) => {
    try {
      const task = svc.getTaskById(Number(req.params.id));
      res.json({ success: true, data: task });
    } catch (e) {
      res.status(404).json({ success: false, message: e.message });
    }
  });

  // PUT /api/tasks/:id
  router.put('/:id', authenticate, (req, res) => {
    try {
      const task = svc.updateTask(Number(req.params.id), req.user.id, req.body);
      res.json({ success: true, data: task, message: 'Task berhasil diperbarui.' });
    } catch (e) {
      res.status(400).json({ success: false, message: e.message });
    }
  });

  // DELETE /api/tasks/:id
  router.delete('/:id', authenticate, (req, res) => {
    try {
      const result = svc.deleteTask(Number(req.params.id), req.user.id);
      res.json({ success: true, ...result });
    } catch (e) {
      res.status(400).json({ success: false, message: e.message });
    }
  });

  return router;
};
