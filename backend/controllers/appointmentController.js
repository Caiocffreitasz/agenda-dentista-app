const db = require('../config/db');
const { logAction } = require('../utils/logger');

// Função auxiliar para buscar o nome de um paciente pelo ID
const getPatientName = async (patientId) => {
  try {
    if (!patientId) return 'ID não informado';
    const [pacientes] = await db.query('SELECT nome FROM pacientes WHERE id = ?', [patientId]);
    return pacientes.length > 0 ? pacientes[0].nome : `ID ${patientId}`;
  } catch {
    return `ID ${patientId}`;
  }
};

// @desc    Criar um novo agendamento
exports.createAppointment = async (req, res) => {
  try {
    const { paciente_id, data_hora, procedimento, dentista_id } = req.body;
    const usuario_id = req.user.id;
    if (!paciente_id || !data_hora || !dentista_id) {
      return res.status(400).json({ message: 'Paciente, Data/Hora e Dentista são obrigatórios.' });
    }
    const sql = 'INSERT INTO agendamentos (paciente_id, usuario_id, data_hora, procedimento, dentista_id) VALUES (?, ?, ?, ?, ?)';
    const [result] = await db.query(sql, [paciente_id, usuario_id, data_hora, procedimento, dentista_id]);
    const patientName = await getPatientName(paciente_id);
    logAction(usuario_id, 'Agendamento Criado', `Novo agendamento para o paciente '${patientName}' na data ${data_hora}.`, result.insertId);
    res.status(201).json({ message: 'Agendamento criado com sucesso!', agendamento: { id: result.insertId, paciente_id, usuario_id, data_hora, procedimento, status: 'agendado', dentista_id } });
  } catch (error) {
    console.error('Erro em createAppointment:', error);
    res.status(500).json({ message: 'Erro no servidor ao criar agendamento.' });
  }
};

// @desc    Listar todos os agendamentos (com lógica de permissão)
exports.getAllAppointments = async (req, res) => {
  try {
    const loggedInUser = req.user;
    let sql = `SELECT a.id, a.data_hora, a.procedimento, a.status, p.nome AS paciente_nome, a.paciente_id FROM agendamentos AS a JOIN pacientes AS p ON a.paciente_id = p.id`;
    const params = [];

    if (loggedInUser.cargo === 'dentista') {
      sql += ' WHERE a.dentista_id = ?';
      params.push(loggedInUser.id);
    } else { // Para admin e secretaria
      if (req.query.dentistaId && req.query.dentistaId !== 'all') {
        sql += ' WHERE a.dentista_id = ?';
        params.push(req.query.dentistaId);
      }
    }
    sql += ' ORDER BY a.data_hora ASC';
    const [appointments] = await db.query(sql, params);
    res.status(200).json(appointments);
  } catch (error) {
    console.error('Erro em getAllAppointments:', error);
    res.status(500).json({ message: 'Erro no servidor ao buscar agendamentos.' });
  }
};

// @desc    Obter um agendamento específico pelo ID
exports.getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `SELECT a.*, p.nome AS paciente_nome, u.nome AS usuario_nome FROM agendamentos AS a JOIN pacientes AS p ON a.paciente_id = p.id JOIN usuarios AS u ON a.usuario_id = u.id WHERE a.id = ?`;
    const [appointments] = await db.query(sql, [id]);
    if (appointments.length === 0) {
      return res.status(404).json({ message: 'Agendamento não encontrado.' });
    }
    res.status(200).json(appointments[0]);
  } catch (error) {
    console.error('Erro em getAppointmentById:', error);
    res.status(500).json({ message: 'Erro no servidor ao buscar o agendamento.' });
  }
};

// @desc    Atualizar um agendamento
exports.updateAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { data_hora, procedimento, status } = req.body;
    const [agendamentos] = await db.query('SELECT paciente_id FROM agendamentos WHERE id = ?', [id]);
    if (agendamentos.length === 0) { return res.status(404).json({ message: 'Agendamento não encontrado.' }); }
    const paciente_id = agendamentos[0].paciente_id;
    await db.query('UPDATE agendamentos SET data_hora = ?, procedimento = ?, status = ? WHERE id = ?', [data_hora, procedimento, status, id]);
    const patientName = await getPatientName(paciente_id);
    logAction(req.user.id, 'Agendamento Atualizado', `O agendamento do paciente '${patientName}' (ID: ${id}) foi atualizado. Novo status: ${status}.`, id);
    res.status(200).json({ message: 'Agendamento atualizado com sucesso!' });
  } catch (error) {
    console.error('Erro em updateAppointment:', error);
    res.status(500).json({ message: 'Erro no servidor ao atualizar o agendamento.' });
  }
};

// @desc    Apagar um agendamento
exports.deleteAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const [agendamentos] = await db.query('SELECT paciente_id FROM agendamentos WHERE id = ?', [id]);
    if (agendamentos.length === 0) { return res.status(404).json({ message: 'Agendamento não encontrado.' }); }
    const paciente_id = agendamentos[0].paciente_id;
    const patientName = await getPatientName(paciente_id);

    // CORREÇÃO: Log antes de apagar
    logAction(req.user.id, 'Agendamento Apagado', `O agendamento do paciente '${patientName}' (ID: ${id}) foi apagado.`, id);
    
    // DEPOIS apaga
    await db.query('DELETE FROM agendamentos WHERE id = ?', [id]);

    res.status(200).json({ message: 'Agendamento apagado com sucesso.' });
  } catch (error) {
    console.error('Erro em deleteAppointment:', error);
    res.status(500).json({ message: 'Erro no servidor ao apagar o agendamento.' });
  }
};