const mongoose = require('mongoose');

const TransacaoSchema = new mongoose.Schema(
  {
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
    contaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conta',
      default: null,
    },
    tipo: {
      type: String,
      enum: ['receita', 'despesa'],
      required: true,
    },
    valor: {
      type: Number,
      required: true,
      min: 0,
    },
    categoria: {
      type: String,
      trim: true,
      default: 'Geral',
    },
    descricao: {
      type: String,
      trim: true,
      default: '',
    },
    statusAprovacao: {
      type: String,
      enum: ['pendente', 'aprovada', 'rejeitada'],
      default: 'pendente',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transacao', TransacaoSchema);
module.exports = mongoose.model('Transacao', TransacaoSchema);
