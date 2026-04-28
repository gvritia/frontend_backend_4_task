const express = require('express');

const app = express();
const port = Number(process.env.PORT || 3001);
const serverName = process.env.SERVER_NAME || 'backend-1';

app.get('/', (req, res) => {
  res.json({
    message: 'Response from backend server',
    server: serverName,
    port,
    pid: process.pid,
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    server: serverName,
    port,
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден.' });
});

app.listen(port, () => {
  console.log(`${serverName} is running on http://localhost:${port}`);
});
