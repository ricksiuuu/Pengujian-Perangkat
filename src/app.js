const express = require('express');
const path = require('path');

function createApp(db) {
  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '../public')));

  app.use('/api/auth',  require('./routes/authRoutes')(db));
  app.use('/api/tasks', require('./routes/taskRoutes')(db));

  app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Task Management System API berjalan.' });
  });

  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
  });

  return app;
}

module.exports = createApp;
