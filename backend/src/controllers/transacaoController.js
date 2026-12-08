const mongoose = require('mongoose');
const Transacao = require('../models/Transacao');

const TRANSACOES_FALLBACK = [];

const isDbConnected = () => mongoose.connection.readyState === 1;

exports.listarTransacoes = async (req, res) => {
  try {
    const { usuarioId } = req.query;
    if (!isDbConnected()) {
      const dados = usuarioId
        ? TRANSACOES_FALLBACK.filter((t) => String(t.usuarioId) === String(usuarioId))
        : TRANSACOES_FALLBACK;
      return res.status(200).json(dados);
    }

    const filtro = usuarioId ? { usuarioId } : {};
    const transacoes = await Transacao.find(filtro).sort({ createdAt: -1 });
    return res.status(200).json(transacoes);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao listar transações', detalhe: error.message });
  }
};

exports.criarTransacao = async (req, res) => {
  try {
    const {
      usuarioId,
      contaId = null,
      tipo,
      valor,
      categoria = 'Geral',
      descricao = '',
      statusAprovacao = 'pendente',
    } = req.body;

    if (!usuarioId || !tipo || valor === undefined) {
      return res.status(400).json({ erro: 'usuarioId, tipo e valor são obrigatórios.' });
    }

    if (!isDbConnected()) {
      const novaFallback = {
        _id: String(Date.now()),
        usuarioId,
        contaId,
        tipo,
        valor: Number(valor),
        categoria,
        descricao,
        statusAprovacao,
      };
      TRANSACOES_FALLBACK.push(novaFallback);
      return res.status(201).json(novaFallback);
    }

    const transacao = await Transacao.create({
      usuarioId,
      contaId,
      tipo,
      valor: Number(valor),
      categoria,
      descricao,
      statusAprovacao,
    });
    return res.status(201).json(transacao);
  } catch (error) {
    return res.status(400).json({ erro: 'Erro ao criar transação', detalhe: error.message });
  }
};
