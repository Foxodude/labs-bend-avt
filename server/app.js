const http = require('node:http');
const os = require('node:os');
const { MongoClient } = require('mongodb');

const client = new MongoClient('mongodb://127.0.0.1:27017', { serverSelectionTimeoutMS: 3000 });
const hostname = '0.0.0.0';
const port = 3030;

async function start() {
  await client.connect();
  const db = client.db('test1');
  await db.command({ ping: 1 });
  console.log('MongoDB подключена');

  const users = db.collection('users');
  const server = http.createServer(async (request, response) => {
    try {
      const count = await users.countDocuments();
      response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end(`Hello ${os.userInfo().username}, you have ${count} documents`);
    } catch (error) {
      console.error(error.message);
      response.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('База данных недоступна');
    }
  });

  server.listen(port, hostname, () => console.log(`Server running at http://${hostname}:${port}/`));
}

start().catch(async error => {
  console.error(error.message);
  await client.close();
  process.exitCode = 1;
});
