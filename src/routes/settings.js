const express = require('express');
const Settings = require('../models/Settings');
const { buildTransport } = require('../services/mailer');

const router = express.Router();

function toPublic(doc) {
  return {
    smtpHost: doc.smtpHost,
    smtpPort: doc.smtpPort,
    smtpSecure: doc.smtpSecure,
    smtpUser: doc.smtpUser,
    // La contrasena nunca se devuelve; solo se indica si hay una guardada.
    smtpPassConfigured: Boolean(doc.smtpPass),
    smtpFrom: doc.smtpFrom,
  };
}

router.get('/email', async (req, res) => {
  const settings = await Settings.getSingleton();
  res.json(toPublic(settings));
});

router.put('/email', async (req, res) => {
  const { smtpHost, smtpPort, smtpSecure, smtpUser, smtpPass, smtpFrom } = req.body || {};
  const settings = await Settings.getSingleton();

  if (smtpHost !== undefined) settings.smtpHost = smtpHost;
  if (smtpPort !== undefined) settings.smtpPort = Number(smtpPort) || 587;
  if (smtpSecure !== undefined) settings.smtpSecure = Boolean(smtpSecure);
  if (smtpUser !== undefined) settings.smtpUser = smtpUser;
  if (smtpFrom !== undefined) settings.smtpFrom = smtpFrom;
  // Solo se actualiza la contrasena si se envia un valor nuevo (no vacio),
  // para no borrarla accidentalmente al editar los demas campos.
  if (smtpPass) settings.smtpPass = smtpPass;

  await settings.save();
  res.json(toPublic(settings));
});

router.post('/email/test', async (req, res) => {
  try {
    const { transporter } = await buildTransport();
    if (!transporter) {
      return res.json({ ok: false, mensaje: 'No hay SMTP configurado; el envio seguira en modo simulado.' });
    }
    await transporter.verify();
    res.json({ ok: true, mensaje: 'Conexion SMTP verificada correctamente.' });
  } catch (err) {
    res.json({ ok: false, mensaje: err.message });
  }
});

module.exports = router;
