const db = require('../config/db');
exports.getHistory = async (req, res) => {
  try {
    const loggedInUser = req.user;
    let sql;
    const params = [];
    if (loggedInUser.cargo === 'dentista') {
      sql = `
        SELECT h.*, u.nome as usuario_nome 
        FROM historico_alteracoes h
        LEFT JOIN usuarios u ON h.usuario_id = u.id
        LEFT JOIN agendamentos a ON h.agendamento_id = a.id
        WHERE h.usuario_id = ? OR a.dentista_id = ?
        GROUP BY h.id ORDER BY h.data_hora DESC LIMIT 100;`;
      params.push(loggedInUser.id, loggedInUser.id);
    } else {
      sql = `
        SELECT h.*, u.nome as usuario_nome 
        FROM historico_alteracoes h
        LEFT JOIN usuarios u ON h.usuario_id = u.id
        ORDER BY h.data_hora DESC LIMIT 100;`;
    }
    const [history] = await db.query(sql, params);
    res.status(200).json(history);
  } catch (error) {
    console.error("Erro ao buscar histórico:", error);
    res.status(500).json({ message: 'Erro no servidor ao buscar histórico.' });
  }
};