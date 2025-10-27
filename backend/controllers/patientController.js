const db = require('../config/db');
const { logAction } = require('../utils/logger');

exports.createPatient = async (req, res) => { /* ... (código que você já tem e está correto) ... */ };

exports.getAllPatients = async (req, res) => {
  try {
    const loggedInUser = req.user;
    let sql = 'SELECT DISTINCT p.id, p.nome, p.telefone, p.cpf FROM pacientes p';
    const params = [];
    if (loggedInUser.cargo === 'dentista') {
      sql += ' JOIN agendamentos a ON p.id = a.paciente_id WHERE a.dentista_id = ?';
      params.push(loggedInUser.id);
    }
    sql += ' ORDER BY p.nome ASC';
    const [patients] = await db.query(sql, params); // Correto para MySQL
    res.status(200).json(patients);
  } catch (error) {
    console.error('Erro em getAllPatients:', error);
    res.status(500).json({ message: 'Erro no servidor ao buscar pacientes.' });
  }
};

exports.getPatientById = async (req, res) => {
  try {
    const { id } = req.params;
    const sql = 'SELECT * FROM pacientes WHERE id = ?';
    const [patients] = await db.query(sql, [id]); // Correto para MySQL
    if (patients.length === 0) { return res.status(404).json({ message: 'Paciente não encontrado.' }); }
    res.status(200).json(patients[0]);
  } catch (error) {
    console.error('Erro em getPatientById:', error);
    res.status(500).json({ message: 'Erro no servidor ao buscar paciente.' });
  }
};

exports.updatePatient = async (req, res) => { /* ... (código que você já tem e está correto) ... */ };
exports.deletePatient = async (req, res) => { /* ... (código que você já tem e está correto) ... */ };