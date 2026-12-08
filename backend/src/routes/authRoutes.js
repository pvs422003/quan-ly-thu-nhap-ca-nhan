const authController = require('../controllers/authController');

function handleAuthRoutes(method, pathname, body) {
  if (method === 'POST' && pathname === '/api/auth/login') return authController.login(body);
  if (method === 'POST' && pathname === '/api/auth/register') return authController.register(body);
  return null;
}

module.exports = handleAuthRoutes;
