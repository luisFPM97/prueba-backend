const express = require('express');
const { runReminderProcess } = require('../services/reminderService');

const router = express.Router();

// Ejecuta el proceso de recordatorios: revisa estados, envia correos y actualiza la BD
router.post('/run', async (req, res) => {
  try {
    const { clienteId } = req.body || {};
    const resultados = await runReminderProcess({ clienteId });
    res.json({ procesadas: resultados.length, resultados });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
