require('dotenv').config();
const connectDB = require('./db');
const Client = require('./models/Client');
const Invoice = require('./models/Invoice');

const dias = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function seed() {
  await connectDB();

  await Invoice.deleteMany({});
  await Client.deleteMany({});

  const [clienteA, clienteB, clienteC] = await Client.insertMany([
    { nombre: 'Ana Torres', email: 'ana.torres@example.com', identificacion: 'CC-1001' },
    { nombre: 'Carlos Ramirez', email: 'carlos.ramirez@example.com', identificacion: 'CC-1002' },
    { nombre: 'Laura Gomez', email: 'laura.gomez@example.com', identificacion: 'CC-1003' },
  ]);

  await Invoice.insertMany([
    // Ana: una factura en primer recordatorio -> debe pasar a segundo
    {
      numero: 'F-1001',
      cliente: clienteA._id,
      monto: 250000,
      fechaEmision: dias(-40),
      fechaVencimiento: dias(-10),
      estado: 'primerrecordatorio',
    },
    {
      numero: 'F-1002',
      cliente: clienteA._id,
      monto: 120000,
      fechaEmision: dias(-5),
      fechaVencimiento: dias(25),
      estado: 'pendiente',
    },

    // Carlos: una factura en segundo recordatorio -> debe ser desactivada
    {
      numero: 'F-2001',
      cliente: clienteB._id,
      monto: 480000,
      fechaEmision: dias(-70),
      fechaVencimiento: dias(-40),
      estado: 'segundorecordatorio',
    },
    {
      numero: 'F-2002',
      cliente: clienteB._id,
      monto: 95000,
      fechaEmision: dias(-2),
      fechaVencimiento: dias(28),
      estado: 'pagado',
    },

    // Laura: una en primer recordatorio y otra ya desactivada (no se toca)
    {
      numero: 'F-3001',
      cliente: clienteC._id,
      monto: 310000,
      fechaEmision: dias(-35),
      fechaVencimiento: dias(-5),
      estado: 'primerrecordatorio',
    },
    {
      numero: 'F-3002',
      cliente: clienteC._id,
      monto: 150000,
      fechaEmision: dias(-100),
      fechaVencimiento: dias(-70),
      estado: 'desactivado',
    },
  ]);

  console.log('[SEED] 3 clientes y 6 facturas creadas.');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
