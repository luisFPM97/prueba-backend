require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./db');

const clientsRouter = require('./routes/clients');
const invoicesRouter = require('./routes/invoices');
const remindersRouter = require('./routes/reminders');
const settingsRouter = require('./routes/settings');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/clients', clientsRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/reminders', remindersRouter);
app.use('/api/settings', settingsRouter);

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`[API] Escuchando en http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('[DB] Error de conexion:', err.message);
    process.exit(1);
  });
