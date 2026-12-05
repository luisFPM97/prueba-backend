const Invoice = require('../models/Invoice');
const Client = require('../models/Client');
const { sendReminderEmail } = require('./mailer');

const SIGUIENTE_ESTADO = {
  primerrecordatorio: 'segundorecordatorio',
  segundorecordatorio: 'desactivado',
};

const ESTADOS_ELEGIBLES = Object.keys(SIGUIENTE_ESTADO);

/**
 * Recorre las facturas en "primerrecordatorio" o "segundorecordatorio",
 * envia el correo correspondiente al cliente y avanza el estado.
 */
async function runReminderProcess({ clienteId } = {}) {
  const filtro = { estado: { $in: ESTADOS_ELEGIBLES } };
  if (clienteId) filtro.cliente = clienteId;

  const facturas = await Invoice.find(filtro).populate('cliente');

  const resultados = [];

  for (const factura of facturas) {
    const estadoAnterior = factura.estado;
    const estadoNuevo = SIGUIENTE_ESTADO[estadoAnterior];
    const cliente = factura.cliente;

    let envio;
    try {
      envio = await sendReminderEmail({ estadoActual: estadoAnterior, cliente, invoice: factura });
    } catch (err) {
      resultados.push({
        facturaId: factura._id,
        numero: factura.numero,
        cliente: cliente.nombre,
        estadoAnterior,
        estadoNuevo: estadoAnterior,
        exito: false,
        error: err.message,
      });
      continue;
    }

    factura.estado = estadoNuevo;
    factura.historial.push({
      estadoAnterior,
      estadoNuevo,
      notificacionEnviada: true,
    });
    await factura.save();

    resultados.push({
      facturaId: factura._id,
      numero: factura.numero,
      cliente: cliente.nombre,
      email: cliente.email,
      estadoAnterior,
      estadoNuevo,
      asuntoCorreo: envio.subject,
      simulado: envio.simulado,
      exito: true,
    });
  }

  return resultados;
}

module.exports = { runReminderProcess, SIGUIENTE_ESTADO };
