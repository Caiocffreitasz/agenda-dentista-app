const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { nome, email, senha, cargo } = req.body;
    if (!nome || !email || !senha || !cargo) {
      return res.status(400).json({ message: 'Todos os campos são obrigatórios.' });
    }
    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);
    const sql = 'INSERT INTO usuarios (nome, email, senha, cargo) VALUES (?, ?, ?, ?)';
    await db.query(sql, [nome, email, senhaHash, cargo]);
    res.status(201).json({ message: 'Usuário registrado com sucesso!' });
  } catch (error) {
    console.error('Erro em register:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Este e-mail já está cadastrado.' });
    }
    res.status(500).json({ message: 'Erro no servidor ao tentar registrar o usuário.' });
  }
};
exports.createUserByAdmin = exports.register;

exports.login = async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ message: 'E-mail e senha são obrigatórios.' });
    }
    const sql = 'SELECT * FROM usuarios WHERE email = ?';
    const [users] = await db.query(sql, [email]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }
    const user = users[0];
    const isMatch = await bcrypt.compare(senha, user.senha);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciais inválidas.' });
    }
    const payload = { id: user.id, nome: user.nome, cargo: user.cargo };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.status(200).json({ message: 'Login bem-sucedido!', token: token });
  } catch (error) {
    console.error('Erro em login:', error);
    res.status(500).json({ message: 'Erro no servidor durante o login.' });
  }
};

exports.getMe = (req, res) => {
  res.status(200).json(req.user);
};

exports.getDentists = async (req, res) => {
  try {
    if (req.user.cargo !== 'administrador' && req.user.cargo !== 'secretaria') {
      return res.status(403).json({ message: 'Acesso negado.' });
    }
    const sql = "SELECT id, nome FROM usuarios WHERE cargo = 'dentista' ORDER BY nome ASC";
    const [dentists] = await db.query(sql);
    res.status(200).json(dentists);
  } catch (error) {
    console.error("Erro ao buscar dentistas:", error);
    res.status(500).json({ message: 'Erro no servidor ao buscar dentistas.' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query("SELECT id, nome, email, cargo FROM usuarios ORDER BY nome");
    res.status(200).json(users);
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);
    res.status(500).json({ message: 'Erro ao buscar usuários.' });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, cargo, senha } = req.body;
    let senhaHash;
    if (senha && senha.trim() !== '') {
      const salt = await bcrypt.genSalt(10);
      senhaHash = await bcrypt.hash(senha, salt);
    }
    let sql = 'UPDATE usuarios SET nome = ?, email = ?, cargo = ?';
    const params = [nome, email, cargo];
    if (senhaHash) {
      sql += ', senha = ?';
      params.push(senhaHash);
    }
    sql += ' WHERE id = ?';
    params.push(id);
    await db.query(sql, params);
    res.status(200).json({ message: 'Usuário atualizado com sucesso!' });
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);
    res.status(500).json({ message: 'Erro no servidor ao atualizar usuário.' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
    res.status(200).json({ message: 'Usuário apagado com sucesso.' });
  } catch (error) {
    console.error("Erro ao apagar usuário:", error);
    res.status(500).json({ message: 'Erro no servidor ao apagar usuário.' });
  }
};