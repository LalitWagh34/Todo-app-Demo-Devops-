const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const port = Number(process.env.PORT || 3000);
const routes = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
};

const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (pathname === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ status: 'ok' }));
  }
  const asset = routes[pathname];
  if (!asset || !['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }
  try {
    const content = await fs.readFile(path.join(__dirname, 'public', asset[0]));
    res.writeHead(200, { 'Content-Type': asset[1] });
    res.end(req.method === 'HEAD' ? undefined : content);
  } catch (error) {
    console.error('Unable to serve asset:', error.message);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Unable to load the app.');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Todo demo running at http://localhost:${port}`);
});
