const jwt = require('jsonwebtoken');

exports.protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded; // Adiciona os dados do token (id, nome, cargo) à requisição
      next();
    } catch (error) {
      res.status(401).json({ message: 'Não autorizado, token inválido.' });
    }
  }
  if (!token) {
    res.status(401).json({ message: 'Não autorizado, nenhum token encontrado.' });
  }
};