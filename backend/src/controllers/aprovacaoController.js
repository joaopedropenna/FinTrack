const mongoose = require('mongoose');
const Transacao = require('../models/Transacao');

const isDbConnected = () => mongoose.connection.readyState === 1;

exports.listarPendentes = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        erro: 'Banco de dados indisponível para consultar aprovações.',
      });
    }

    const pendentes = await Transacao.find({ statusAprovacao: 'pendente' }).sort({ createdAt: -1 });
    return res.status(200).json(pendentes);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao buscar aprovações pendentes', detalhe: error.message });
  }
};

exports.atualizarStatusAprovacao = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(503).json({
        erro: 'Banco de dados indisponível para processar aprovação.',
      });
    }

    const { id } = req.params;
    const { statusAprovacao } = req.body;

    if (!['aprovada', 'rejeitada'].includes(statusAprovacao)) {
      return res.status(400).json({
        erro: 'statusAprovacao deve ser "aprovada" ou "rejeitada".',
      });
    }

    const transacao = await Transacao.findByIdAndUpdate(
      id,
      { statusAprovacao },
      { new: true, runValidators: true }
    );

    if (!transacao) {
      return res.status(404).json({ erro: 'Transação não encontrada.' });
    }

    return res.status(200).json(transacao);
  } catch (error) {
    return res.status(400).json({ erro: 'Erro ao atualizar aprovação', detalhe: error.message });
  }
};
