const express = require('express');
const Invoice = require('../models/Invoice');

const router = express.Router();

// Resumen de todas las facturas (para la interfaz grafica)
router.get('/', async (req, res) => {
  const { estado, clienteId } = req.query;
  const filtro = {};
  if (estado) filtro.estado = estado;
  if (clienteId) filtro.cliente = clienteId;

  const facturas = await Invoice.find(filtro).populate('cliente').sort({ fechaVencimiento: 1 });
  res.json(facturas);
});

router.get('/resumen', async (req, res) => {
  const conteos = await Invoice.aggregate([
    { $group: { _id: '$estado', total: { $sum: 1 }, monto: { $sum: '$monto' } } },
  ]);
  res.json(conteos);
});

module.exports = router;
