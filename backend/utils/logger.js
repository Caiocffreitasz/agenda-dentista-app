const db = require('../config/db');

const logAction = async (usuario_id, acao, descricao, agendamento_id = null) => {
  try {
    const sql = 'INSERT INTO historico_alteracoes (usuario_id, acao, descricao, agendamento_id) VALUES ($1, $2, $3, $4)';
    await db.query(sql, [usuario_id, acao, descricao, agendamento_id]);
  } catch (error) {
    console.error('Erro ao salvar ação no histórico:', error);
  }
};

module.exports = { logAction };