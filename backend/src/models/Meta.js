const mongoose = require('mongoose');

const MetaSchema = new mongoose.Schema(
  {
    usuarioId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Usuario',
      required: true,
    },
    titulo: {
      type: String,
      required: true,
      trim: true,
    },
    valorAlvo: {
      type: Number,
      required: true,
      min: 0,
    },
    valorAtual: {
      type: Number,
      default: 0,
      min: 0,
    },
    prazo: {
      type: Date,
      default: null,
    },
    concluida: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Meta', MetaSchema);
