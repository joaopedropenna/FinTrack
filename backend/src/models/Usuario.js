const mongoose = require('mongoose');

const ControlePaisSchema = new mongoose.Schema(
  {
    exigirAprovacaoDespesa: { type: Boolean, default: true },
    limiteGastoDiario: { type: Number, default: null },
    limiteGastoMensal: { type: Number, default: 0 },
    permitirNovaMeta: { type: Boolean, default: true },
  },
  { _id: false }
);

const UsuarioSchema = new mongoose.Schema(
  {
    nome: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    senha: {
      type: String,
      required: true,
    },
    tipo: {
      type: String,
      enum: ['responsavel', 'dependente'],
      required: true,
      default: 'dependente',
    },
    responsavelId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      default: null,
    },
    controlePais: {
      type: ControlePaisSchema,
      default: () => ({}),
    },
    pontos: {
      type: Number,
      default: 0,
    },
    ofensiva: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Usuario', UsuarioSchema);