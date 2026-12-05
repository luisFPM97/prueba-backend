const mongoose = require('mongoose');

const clientSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true },
    email: { type: String, required: true },
    identificacion: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Client', clientSchema);
