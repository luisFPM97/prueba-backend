const express = require('express');
const Client = require('../models/Client');

const router = express.Router();

router.get('/', async (req, res) => {
  const clientes = await Client.find().sort({ nombre: 1 });
  res.json(clientes);
});

module.exports = router;
