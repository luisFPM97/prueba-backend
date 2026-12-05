const nodemailer = require('nodemailer');
const Settings = require('../models/Settings');

async function getEffectiveConfig() {
  const settings = await Settings.getSingleton();

  // La configuracion guardada en la base de datos (desde la interfaz) tiene
  // prioridad; si esta vacia, se usan las variables de entorno como respaldo.
  return {
    host: settings.smtpHost || process.env.SMTP_HOST || '',
    port: settings.smtpPort || Number(process.env.SMTP_PORT) || 587,
    secure: settings.smtpHost ? settings.smtpSecure : process.env.SMTP_SECURE === 'true',
    user: settings.smtpUser || process.env.SMTP_USER || '',
    pass: settings.smtpUser ? settings.smtpPass : process.env.SMTP_PASS || '',
    from:
      settings.smtpFrom ||
      process.env.SMTP_FROM ||
      'Notificaciones <no-reply@example.com>',
  };
}

async function buildTransport() {
  const config = await getEffectiveConfig();
  if (!config.host || !config.user) {
    return { transporter: null, from: config.from };
  }
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: { user: config.user, pass: config.pass },
  });
  return { transporter, from: config.from };
}

const TEMPLATES = {
  // El cliente estaba en "primer recordatorio" y pasa a "segundo recordatorio"
  primerrecordatorio: ({ nombre, numero, monto }) => ({
    subject: `Aviso: su factura ${numero} ha pasado a segundo recordatorio`,
    text:
      `Estimado/a ${nombre},\n\n` +
      `Le informamos que su factura ${numero} por un valor de ${monto} ` +
      `ha pasado de primer a segundo recordatorio de pago pendiente.\n` +
      `Le solicitamos regularizar su situacion a la brevedad para evitar la desactivacion del servicio.\n\n` +
      `Atentamente,\nEquipo de Cobranza`,
  }),
  // El cliente estaba en "segundo recordatorio" y va a ser desactivado
  segundorecordatorio: ({ nombre, numero, monto }) => ({
    subject: `Aviso importante: su factura ${numero} sera desactivada`,
    text:
      `Estimado/a ${nombre},\n\n` +
      `Le informamos que, al no haber recibido el pago de su factura ${numero} ` +
      `por un valor de ${monto} tras el segundo recordatorio, su servicio sera desactivado.\n` +
      `Por favor contactenos a la brevedad para evitar esta accion.\n\n` +
      `Atentamente,\nEquipo de Cobranza`,
  }),
};

async function sendReminderEmail({ estadoActual, cliente, invoice }) {
  const template = TEMPLATES[estadoActual];
  if (!template) {
    throw new Error(`No existe plantilla de correo para el estado "${estadoActual}"`);
  }

  const { subject, text } = template({
    nombre: cliente.nombre,
    numero: invoice.numero,
    monto: invoice.monto,
  });

  const { transporter, from } = await buildTransport();

  if (!transporter) {
    console.log('[MAILER][SIMULADO] Para:', cliente.email, '| Asunto:', subject);
    return { simulado: true, to: cliente.email, subject, text };
  }

  await transporter.sendMail({
    from,
    to: cliente.email,
    subject,
    text,
  });

  return { simulado: false, to: cliente.email, subject, text };
}

module.exports = { sendReminderEmail, buildTransport };
