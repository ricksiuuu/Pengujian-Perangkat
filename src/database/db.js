const low = require('lowdb');
const FileSync = require('lowdb/adapters/FileSync');
const Memory = require('lowdb/adapters/Memory');

function createDatabase(filePath) {
  const adapter = (filePath && filePath !== ':memory:') ? new FileSync(filePath) : new Memory();
  const db = low(adapter);

  db.defaults({
    users: [],
    tasks: [],
    _counters: { users: 0, tasks: 0 }
  }).write();

  db.close = () => {};
  return db;
}

function nextId(db, collection) {
  const current = db.get(`_counters.${collection}`).value();
  const next = current + 1;
  db.set(`_counters.${collection}`, next).write();
  return next;
}

module.exports = { createDatabase, nextId };
