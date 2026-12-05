const mongoose = require('mongoose');

const ESTADOS = [
  'pendiente',
  'primerrecordatorio',
  'segundorecordatorio',
  'desactivado',
  'pagado',
];

const invoiceSchema = new mongoose.Schema(
  {
    numero: { type: String, required: true },
    cliente: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
    monto: { type: Number, required: true },
    fechaEmision: { type: Date, required: true },
    fechaVencimiento: { type: Date, required: true },
    estado: { type: String, enum: ESTADOS, default: 'pendiente' },
    historial: [
      {
        estadoAnterior: String,
        estadoNuevo: String,
        fecha: { type: Date, default: Date.now },
        notificacionEnviada: Boolean,
      },
    ],
  },
  { timestamps: true }
);

invoiceSchema.statics.ESTADOS = ESTADOS;

module.exports = mongoose.model('Invoice', invoiceSchema);
