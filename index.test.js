const http = require('node:http');
const app = require('./index');

let server;
let baseUrl;

function get(pathname) {
  return new Promise((resolve, reject) => {
    http
      .get(`${baseUrl}${pathname}`, (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, body: JSON.parse(body) });
        });
      })
      .on('error', reject);
  });
}

beforeAll((done) => {
  server = http.createServer(app);
  server.listen(0, '127.0.0.1', () => {
    baseUrl = `http://127.0.0.1:${server.address().port}`;
    done();
  });
});

afterAll((done) => {
  server.close(done);
});

test('GET / mengembalikan status ok dan versi aplikasi', async () => {
  const res = await get('/');
  expect(res.status).toBe(200);
  expect(res.body).toMatchObject({
    status: 'ok',
    message: 'Latihan dependensi & build berhasil!',
    app: 'latihan-dependensi-build@1.0.0',
  });
  expect(res.body.nodeVersion).toMatch(/^v20\./);
});

test('GET /health mengembalikan status ok', async () => {
  const res = await get('/health');
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: 'ok' });
});
