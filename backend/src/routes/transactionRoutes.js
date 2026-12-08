const transactionController = require('../controllers/transactionController');
const categoryController = require('../controllers/categoryController');

function handleTransactionRoutes(method, pathname, query, body, userId) {
  if (method === 'GET' && pathname === '/api/categories') {
    return categoryController.getCategories(userId, query);
  }
  if (method === 'POST' && pathname === '/api/categories') {
    return categoryController.createCategory(userId, body);
  }
  if (method === 'GET' && pathname === '/api/wallets') {
    return categoryController.getWallets(userId);
  }
  if (method === 'GET' && pathname === '/api/transactions') {
    return transactionController.listTransactions(userId, query);
  }
  if (method === 'POST' && pathname === '/api/transactions') {
    return transactionController.createTransaction(userId, body);
  }
  const matchId = pathname.match(/^\/api\/transactions\/(\d+)$/);
  if (matchId) {
    const id = Number(matchId[1]);
    if (method === 'PUT') return transactionController.updateTransaction(id, userId, body);
    if (method === 'DELETE') return transactionController.deleteTransaction(id, userId);
  }
  return null;
}

module.exports = handleTransactionRoutes;
