const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/facturas_recordatorios';
  await mongoose.connect(uri);
  console.log(`[DB] Conectado a MongoDB: ${uri}`);
}

module.exports = connectDB;
