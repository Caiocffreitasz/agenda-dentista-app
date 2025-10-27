const db = require('../config/db');
const { logAction } = require('../utils/logger');

const getPatientName = async (patientId) => { /* ... (código que você já tem e está correto) ... */ };
exports.createAppointment = async (req, res) => { /* ... (código que você já tem e está correto) ... */ };

exports.getAllAppointments = async (req, res) => {
  try {
    const loggedInUser = req.user;
    let sql = `SELECT a.id, a.data_hora, a.procedimento, a.status, p.nome AS paciente_nome, a.paciente_id FROM agendamentos AS a JOIN pacientes AS p ON a.paciente_id = p.id`;
    const params = [];
    if (loggedInUser.cargo === 'dentista') {
      sql += ' WHERE a.dentista_id = ?';
      params.push(loggedInUser.id);
    } else {
      if (req.query.dentistaId && req.query.dentistaId !== 'all') {
        sql += ' WHERE a.dentista_id = ?';
        params.push(req.query.dentistaId);
      }
    }
    sql += ' ORDER BY a.data_hora ASC';
    const [appointments] = await db.query(sql, params); // Correto para MySQL
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Erro em getAllAppointments:', error);
    res.status(500).json({ message: 'Erro no servidor ao buscar agendamentos.' });
  }
};

exports.getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `SELECT a.*, p.nome AS paciente_nome, u.nome AS usuario_nome FROM agendamentos AS a JOIN pacientes AS p ON a.paciente_id = p.id JOIN usuarios AS u ON a.usuario_id = u.id WHERE a.id = ?`;
    const [appointments] = await db.query(sql, [id]); // Correto para MySQL
    if (appointments.length === 0) { return res.status(404).json({ message: 'Agendamento não encontrado.' }); }
    res.status(200).json(appointments[0]);
  } catch (error) {
    console.error('Erro em getAppointmentById:', error);
    res.status(500).json({ message: 'Erro no servidor ao buscar o agendamento.' });
  }
};

exports.updateAppointment = async (req, res) => { /* ... (código que você já tem e está correto) ... */ };
exports.deleteAppointment = async (req, res) => { /* ... (código que você já tem e está correto) ... */ };