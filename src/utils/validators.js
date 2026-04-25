function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function validatePassword(password) {
  if (!password || typeof password !== 'string') return false;
  return password.length >= 6;
}

function validateName(name) {
  if (!name || typeof name !== 'string') return false;
  return name.trim().length >= 2;
}

function validateRole(role) {
  return ['admin', 'user'].includes(role);
}

function validateTaskTitle(title) {
  if (!title || typeof title !== 'string') return false;
  return title.trim().length >= 3;
}

function validatePriority(priority) {
  return ['low', 'medium', 'high'].includes(priority);
}

function validateStatus(status) {
  return ['todo', 'in_progress', 'done'].includes(status);
}

function validateDueDate(date) {
  if (!date) return true; // optional
  return !isNaN(new Date(date).getTime());
}

function sanitize(str) {
  if (typeof str !== 'string') return '';
  return str.trim().replace(/[<>]/g, '');
}

module.exports = {
  validateEmail, validatePassword, validateName, validateRole,
  validateTaskTitle, validatePriority, validateStatus, validateDueDate, sanitize
};
