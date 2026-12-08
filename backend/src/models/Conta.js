const mongoose = require('mongoose');

const ContaSchema = new mongoose.Schema(
  {
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
    nome: {
      type: String,
      required: true,
      trim: true,
      default: 'Conta Principal',
    },
    tipo: {
      type: String,
      enum: ['carteira', 'conta', 'cofrinho'],
      default: 'carteira',
    },
    saldo: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conta', ContaSchema);
