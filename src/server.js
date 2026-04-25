const path = require('path');
const fs = require('fs');
const { createDatabase } = require('./database/db');
const createApp = require('./app');

const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = createDatabase(path.join(dataDir, 'tasks.db'));
const app = createApp(db);
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`\n✅ Server berjalan di http://localhost:${PORT}`);
  console.log(`📋 Task Management System siap digunakan!\n`);
});
