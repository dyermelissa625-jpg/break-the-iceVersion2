const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

const profileRoutes = require('./routes/profile');
app.use('/api', profileRoutes);

const matchRoutes = require('./routes/match');
app.use('/api/match', matchRoutes);

module.exports = app;