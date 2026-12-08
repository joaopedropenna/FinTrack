const mongoose = require('mongoose');
const Meta = require('../models/Meta');

const METAS_FALLBACK = [];

const isDbConnected = () => mongoose.connection.readyState === 1;

exports.listarMetas = async (req, res) => {
  try {
    const { usuarioId } = req.query;
    if (!isDbConnected()) {
      const dados = usuarioId
        ? METAS_FALLBACK.filter((m) => String(m.usuarioId) === String(usuarioId))
        : METAS_FALLBACK;
      return res.status(200).json(dados);
    }

    const filtro = usuarioId ? { usuarioId } : {};
    const metas = await Meta.find(filtro).sort({ createdAt: -1 });
    return res.status(200).json(metas);
  } catch (error) {
    return res.status(500).json({ erro: 'Erro ao listar metas', detalhe: error.message });
  }
};

exports.criarMeta = async (req, res) => {
  try {
    const { usuarioId, titulo, valorAlvo, valorAtual = 0, prazo } = req.body;

    if (!usuarioId) {
      return res.status(400).json({ erro: 'O campo usuarioId é obrigatório para criar uma meta.' });
    }
    if (!titulo || valorAlvo === undefined) {
      return res.status(400).json({ erro: 'Título e valorAlvo são obrigatórios.' });
    }

    if (!isDbConnected()) {
      const novaFallback = {
        _id: String(Date.now()),
        usuarioId,
        titulo,
        valorAlvo: Number(valorAlvo),
        valorAtual: Number(valorAtual) || 0,
        prazo: prazo || null,
        concluida: false,
      };
      METAS_FALLBACK.push(novaFallback);
      return res.status(201).json(novaFallback);
    }

    const meta = await Meta.create({
      usuarioId,
      titulo,
      valorAlvo: Number(valorAlvo),
      valorAtual: Number(valorAtual) || 0,
      prazo: prazo || null,
    });
    return res.status(201).json(meta);
  } catch (error) {
    return res.status(400).json({ erro: 'Erro ao criar meta', detalhe: error.message });
  }
};
