exports.admin = (req, res, next) => {
  if (req.user && req.user.cargo === 'administrador') {
    next();
  } else {
    res.status(403).json({ message: 'Acesso negado. Rota apenas para administradores.' });
  }
};