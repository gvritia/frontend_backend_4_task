const express = require('express');

const app = express();
const port = Number(process.env.PORT || 3000);
const serverName = process.env.SERVER_NAME || 'backend';

app.get('/', (req, res) => {
  res.json({
    message: 'Response from backend server',
    server: serverName,
    port,
    timestamp: new Date().toISOString(),
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    server: serverName,
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден.' });
});

app.listen(port, () => {
  console.log(`${serverName} is running on port ${port}`);
});
