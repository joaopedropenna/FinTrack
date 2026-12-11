const mongoose = require('mongoose');
const Transacao = require('../models/Transacao');

const Conta = require('../models/Conta');
const Usuario = require('../models/Usuario');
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
    const { usuarioId, contaId, tipo, valor, categoria = 'Geral', descricao = '' } = req.body;
    if (!mongoose.isValidObjectId(usuarioId) || (contaId && !mongoose.isValidObjectId(contaId)) || !['receita', 'despesa'].includes(tipo) || !Number.isFinite(Number(valor)) || Number(valor) <= 0) {
      return res.status(400).json({ erro: 'Usuário, conta, tipo ou valor inválido.' });
    }
    if (!isDbConnected()) return res.status(503).json({ erro: 'Banco indisponível.' });
    if (!await Usuario.exists({ _id: usuarioId })) return res.status(404).json({ erro: 'Usuário não encontrado.' });
    const contas = await Conta.find(contaId ? { _id: contaId, usuarioId } : { usuarioId }).limit(2);
    if (contas.length !== 1) return res.status(400).json({ erro: 'Informe uma conta válida do usuário.' });
    const transacao = await Transacao.create({ usuarioId, contaId: contas[0]._id, tipo, valor: Number(valor), categoria, descricao, statusAprovacao: 'pendente' });
    return res.status(201).json(transacao);
  } catch (error) {
    return res.status(400).json({ erro: 'Erro ao criar transação', detalhe: error.message });
  }
};
