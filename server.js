const http = require('node:http');

const port = Number(process.env.PORT || 3000);
const todos = [
  { id: 1, title: 'Push code to GitHub', completed: false },
  { id: 2, title: 'Create a Jenkins pipeline', completed: false },
  { id: 3, title: 'Build a Docker image', completed: false },
];

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.method === 'GET' && req.url === '/') {
    res.end(JSON.stringify({ message: 'Todo demo is running!' }));
  } else if (req.method === 'GET' && req.url === '/todos') {
    res.end(JSON.stringify(todos));
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'Not found' }));
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Todo demo running at http://localhost:${port}`);
});
