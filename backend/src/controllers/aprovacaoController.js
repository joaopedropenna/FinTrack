const mongoose = require('mongoose');
const Transacao = require('../models/Transacao');
const Conta = require('../models/Conta');
const Usuario = require('../models/Usuario');
const falha = (status, message) => Object.assign(new Error(message), { status });
const idValido = id => mongoose.isValidObjectId(id);
const responderErro = (res, e) => res.status(e.status || 500).json({ erro: e.message });

async function dependenteDoResponsavel(usuarioId, responsavelId, session) {
  if (!idValido(responsavelId)) throw falha(400, 'Informe responsavelId.');
  const responsavel = await Usuario.findOne({ _id: responsavelId, tipo: 'responsavel' }).session(session || null);
  const dependente = await Usuario.findOne({ _id: usuarioId, tipo: 'dependente', responsavelId }).session(session || null);
  if (!responsavel || !dependente) throw falha(403, 'Responsável não vinculado ao dependente.');
  return dependente;
}

exports.listarPendentes = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) throw falha(503, 'Banco indisponível.');
    const pendentes = await Transacao.find({ statusAprovacao: 'pendente' }).sort({ createdAt: -1 });
    return res.json(pendentes);
  } catch (e) { return responderErro(res, e); }
};

async function decidir(req, res, status) {
  let session;
  try {
    if (mongoose.connection.readyState !== 1) throw falha(503, 'Banco indisponível.');
    if (!idValido(req.params.id)) throw falha(400, 'ID inválido.');
    session = await mongoose.startSession();
    let resultado;
    await session.withTransaction(async () => {
      const t = await Transacao.findById(req.params.id).session(session);
      if (!t) throw falha(404, 'Transação não encontrada.');
      if (t.statusAprovacao !== 'pendente') throw falha(409, 'Transação já processada.');
      const d = await dependenteDoResponsavel(t.usuarioId, req.body?.responsavelId, session);
      if (status === 'aprovada') {
        // Serializa aprovações do mesmo dependente, inclusive em contas distintas.
        await Usuario.updateOne({ _id: d._id }, { $inc: { __v: 1 } }, { session });
        if (!Number.isFinite(t.valor) || t.valor <= 0) throw falha(400, 'Valor inválido.');
        const contas = await Conta.find(t.contaId ? { _id: t.contaId, usuarioId: t.usuarioId } : { usuarioId: t.usuarioId }).limit(2).session(session);
        if (contas.length !== 1) throw falha(400, 'Conta inexistente ou ambígua.');
        t.contaId = contas[0]._id;
        const agora = new Date();
        if (t.tipo === 'despesa') {
          // Dia civil de Brasília (UTC-3).
          const inicio = new Date(agora.getTime() - 3 * 3600000);
          inicio.setUTCHours(0, 0, 0, 0);
          inicio.setTime(inicio.getTime() + 3 * 3600000);
          const fim = new Date(inicio.getTime() + 86400000);
          const limite = d.controlePais?.limiteGastoDiario;
          if (limite != null) {
            const gastos = await Transacao.aggregate([{ $match: { usuarioId: t.usuarioId, tipo: 'despesa', statusAprovacao: 'aprovada', $or: [{ aprovadaEm: { $gte: inicio, $lt: fim } }, { aprovadaEm: null, updatedAt: { $gte: inicio, $lt: fim } }] } }, { $group: { _id: null, total: { $sum: '$valor' } } }]).session(session);
            if (Math.round(((gastos[0]?.total || 0) + t.valor) * 100) > Math.round(limite * 100)) throw falha(409, 'Limite diário excedido.');
          }
        }
        const filtro = { _id: t.contaId, usuarioId: t.usuarioId };
        if (t.tipo === 'despesa') filtro.saldo = { $gte: t.valor };
        const conta = await Conta.findOneAndUpdate(filtro, { $inc: { saldo: t.tipo === 'despesa' ? -t.valor : t.valor } }, { new: true, session });
        if (!conta) throw falha(409, 'Saldo insuficiente ou conta inválida.');
        t.aprovadaEm = agora;
      }
      t.statusAprovacao = status;
      await t.save({ session });
      resultado = t;
    });
    return res.json({ transacao: resultado });
  } catch (e) { return responderErro(res, e); }
  finally { if (session) await session.endSession(); }
}
exports.aprovarTransacao = (req, res) => decidir(req, res, 'aprovada');
exports.negarTransacao = (req, res) => decidir(req, res, 'rejeitada');
exports.configurarLimite = async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) throw falha(503, 'Banco indisponível.');
    const { responsavelId, limiteDiario } = req.body;
    if (!idValido(req.params.dependenteId) || typeof limiteDiario !== 'number' || !Number.isFinite(limiteDiario) || limiteDiario < 0) throw falha(400, 'Dependente ou limite inválido.');
    const d = await dependenteDoResponsavel(req.params.dependenteId, responsavelId);
    const atualizado = await Usuario.findOneAndUpdate({ _id: d._id, responsavelId, tipo: 'dependente' }, { $set: { 'controlePais.limiteGastoDiario': limiteDiario } }, { new: true, runValidators: true });
    if (!atualizado) throw falha(403, 'Vínculo alterado.');
    return res.json({ dependenteId: d._id, limiteDiario: atualizado.controlePais.limiteGastoDiario });
  } catch (e) { return responderErro(res, e); }
};
