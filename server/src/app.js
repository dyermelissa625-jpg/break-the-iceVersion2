const express = require('express');
const cors = require('cors');
require('dotenv').config({ override: false });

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

const gamesRoutes = require("./routes/songAssociation");
app.use("/api/games", gamesRoutes);

module.exports = app;