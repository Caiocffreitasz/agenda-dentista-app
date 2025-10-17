const db = require('../config/db');
const { logAction } = require('../utils/logger');

exports.createPatient = async (req, res) => {
  try {
    const { nome, telefone, cpf, observacoes } = req.body;
    if (!nome) { return res.status(400).json({ message: 'O campo "nome" é obrigatório.' }); }
    const sql = 'INSERT INTO pacientes (nome, telefone, cpf, observacoes) VALUES (?, ?, ?, ?)';
    const [result] = await db.query(sql, [nome, telefone, cpf, observacoes]);
    logAction(req.user.id, 'Paciente Criado', `O paciente '${nome}' (ID: ${result.insertId}) foi criado.`);
    res.status(201).json({ message: 'Paciente cadastrado com sucesso!', paciente: { id: result.insertId, nome, telefone, cpf, observacoes } });
  } catch (error) {
    console.error('Erro em createPatient:', error);
    if (error.code === 'ER_DUP_ENTRY') { return res.status(409).json({ message: 'Este CPF já está cadastrado.' }); }
    res.status(500).json({ message: 'Erro no servidor ao cadastrar paciente.' });
  }
};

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
    const [patients] = await db.query(sql, params);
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
    const [patients] = await db.query(sql, [id]);
    if (patients.length === 0) { return res.status(404).json({ message: 'Paciente não encontrado.' }); }
    res.status(200).json(patients[0]);
  } catch (error) {
    console.error('Erro em getPatientById:', error);
    res.status(500).json({ message: 'Erro no servidor ao buscar paciente.' });
  }
};

exports.updatePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, telefone, cpf, observacoes } = req.body;
    const [existingPatient] = await db.query('SELECT * FROM pacientes WHERE id = ?', [id]);
    if (existingPatient.length === 0) { return res.status(404).json({ message: 'Paciente não encontrado.' }); }
    const updateSql = 'UPDATE pacientes SET nome = ?, telefone = ?, cpf = ?, observacoes = ? WHERE id = ?';
    await db.query(updateSql, [nome, telefone, cpf, observacoes, id]);
    logAction(req.user.id, 'Paciente Atualizado', `Os dados do paciente '${nome}' (ID: ${id}) foram atualizados.`);
    res.status(200).json({ message: 'Paciente atualizado com sucesso!' });
  } catch (error) {
    console.error('Erro em updatePatient:', error);
    if (error.code === 'ER_DUP_ENTRY') { return res.status(409).json({ message: 'Este CPF já pertence a outro paciente.' }); }
    res.status(500).json({ message: 'Erro no servidor ao atualizar paciente.' });
  }
};

exports.deletePatient = async (req, res) => {
  try {
    const { id } = req.params;
    const [existingPatient] = await db.query('SELECT * FROM pacientes WHERE id = ?', [id]);
    if (existingPatient.length === 0) { return res.status(404).json({ message: 'Paciente não encontrado.' }); }
    const deleteSql = 'DELETE FROM pacientes WHERE id = ?';
    await db.query(deleteSql, [id]);
    logAction(req.user.id, 'Paciente Apagado', `O paciente '${existingPatient[0].nome}' (ID: ${id}) foi apagado.`);
    res.status(200).json({ message: 'Paciente apagado com sucesso.' });
  } catch (error) {
    console.error('Erro em deletePatient:', error);
    res.status(500).json({ message: 'Erro no servidor ao apagar paciente.' });
  }
};