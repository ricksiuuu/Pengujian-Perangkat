const express = require('express');
const UserService = require('../services/userService');
const { authenticate } = require('../middleware/auth');

module.exports = (db) => {
  const router = express.Router();
  const svc = new UserService(db);

  // POST /api/auth/register
  router.post('/register', (req, res) => {
    try {
      const user = svc.register(req.body);
      res.status(201).json({ success: true, data: user, message: 'Registrasi berhasil.' });
    } catch (e) {
      res.status(400).json({ success: false, message: e.message });
    }
  });

  // POST /api/auth/login
  router.post('/login', (req, res) => {
    try {
      const result = svc.login(req.body.email, req.body.password);
      res.json({ success: true, data: result });
    } catch (e) {
      res.status(401).json({ success: false, message: e.message });
    }
  });

  // GET /api/auth/me
  router.get('/me', authenticate, (req, res) => {
    try {
      const user = svc.getUserById(req.user.id);
      res.json({ success: true, data: user });
    } catch (e) {
      res.status(404).json({ success: false, message: e.message });
    }
  });

  return router;
};
