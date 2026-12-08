const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const handleAuthRoutes = require('./routes/authRoutes');
const handleTransactionRoutes = require('./routes/transactionRoutes');

const PORT = Number(process.env.PORT || 3000);
const FRONTEND_DIR = path.join(__dirname, '..', '..', 'frontend');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-User-Id',
  });
  res.end(JSON.stringify(data));
}

function parseBody(req) {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

function serveStatic(res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.join(FRONTEND_DIR, path.normalize(safePath));
  if (!filePath.startsWith(FRONTEND_DIR) || !fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('404 Not Found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});
  const parsed = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = parsed.pathname;

  if (pathname.startsWith('/api/')) {
    const body = ['POST', 'PUT'].includes(req.method) ? await parseBody(req) : {};
    const query = Object.fromEntries(parsed.searchParams.entries());
    const userId = Number(req.headers['x-user-id'] || query.userId || 1);

    const authResult = handleAuthRoutes(req.method, pathname, body);
    if (authResult) return sendJson(res, authResult.status, authResult.data);

    const txResult = handleTransactionRoutes(req.method, pathname, query, body, userId);
    if (txResult) return sendJson(res, txResult.status, txResult.data);

    return sendJson(res, 404, { message: 'API endpoint không tồn tại.' });
  }

  serveStatic(res, pathname);
});

server.listen(PORT, () => {
  console.log(`Server Quản lý Thu Chi Cá Nhân đang chạy tại: http://localhost:${PORT}`);
});
