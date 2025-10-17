import React from 'react';
import { Navigate } from 'react-router-dom';

// Este componente funciona como um "invólucro" ou "porteiro"
const ProtectedRoute = ({ children }) => {
  // 1. Verificar se existe um token no Local Storage
  const token = localStorage.getItem('token');

  // 2. Se NÃO houver token...
  if (!token) {
    // ...redireciona o usuário para a página de login.
    // O 'replace' impede que o usuário use o botão "voltar" do navegador para acessar a rota protegida.
    return <Navigate to="/login" replace />;
  }

  // 3. Se houver um token, permite que o componente filho (a página do Dashboard) seja renderizado.
  return children;
};

export default ProtectedRoute;