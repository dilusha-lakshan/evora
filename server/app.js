const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json()); // lets req.body read JSON

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok' });
});

module.exports = app;