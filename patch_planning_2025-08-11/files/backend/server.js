require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const serviceRoutes = require('./routes/serviceRoutes');

const app = express();
app.use(express.json());
app.use(cors());

app.use('/api', authRoutes);
app.use('/api', userRoutes);
app.use('/api', serviceRoutes);

app.get('/health', (_req, res) => res.json({ ok: true }));

async function start() {
  await sequelize.authenticate();
  const port = process.env.PORT || 3000;
  return app.listen(port, () => console.log(`API listening on http://localhost:${port}`));
}

module.exports = { app, start };
